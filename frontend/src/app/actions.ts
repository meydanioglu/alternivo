"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { startCheckout } from "@/lib/auth/checkout";
import { AuthApiError, authPost, clearTokens, login, userApi, userUpload } from "@/lib/auth/session";

export interface FormState {
  error?: string;
  ok?: string;
  fieldErrors?: Record<string, string>;
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();
const list = (form: FormData, name: string) =>
  form.getAll(name).map(String).map((v) => v.trim()).filter(Boolean);
const commaList = (value: string) =>
  value.split(/[,\n]/).map((v) => v.trim()).filter(Boolean);

/** Only same-site relative paths are allowed as post-login destinations. */
const safeNext = (value: string) => (value.startsWith("/") && !value.startsWith("//") ? value : "/account");

function failure(error: unknown, fallback: string): FormState {
  if (error instanceof AuthApiError) {
    if (error.status === 403 && error.message.startsWith("Confirm your e-mail")) return { error: error.message };
    if (error.status === 401 || error.status === 403) return { error: "Please sign in again to continue." };
    if (error.status === 429) return { error: "Too many attempts. Please wait a few minutes and try again." };
    return { error: error.message || fallback };
  }
  return { error: fallback };
}

// ---------- Account ----------

export async function loginAction(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  const password = String(form.get("password") ?? "");
  if (!email || !password) return { error: "Enter your e-mail and password." };
  try {
    await login(email, password);
  } catch (error) {
    if (error instanceof AuthApiError && error.status === 401) {
      return { error: "E-mail or password is incorrect, or the account is not confirmed yet." };
    }
    return failure(error, "Sign-in failed. Please try again.");
  }
  redirect(safeNext(text(form, "next")));
}

export async function registerAction(_: FormState, form: FormData): Promise<FormState> {
  const displayName = text(form, "displayName");
  const email = text(form, "email");
  const password = String(form.get("password") ?? "");
  const fieldErrors: Record<string, string> = {};
  if (displayName.length < 2 || displayName.length > 60) fieldErrors.displayName = "Use 2–60 characters.";
  if (!/^\S+@\S+\.\S+$/.test(email)) fieldErrors.email = "Enter a valid e-mail address.";
  if (password.length < 10) fieldErrors.password = "Use at least 10 characters.";
  else if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password)) {
    fieldErrors.password = "Include an uppercase letter, a lowercase letter and a number.";
  }
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  try {
    await authPost("register", { email, password });
  } catch (error) {
    if (error instanceof AuthApiError && Object.keys(error.errors).some((k) => k.includes("Duplicate"))) {
      return { fieldErrors: { email: "An account with this e-mail already exists." } };
    }
    return failure(error, "Registration failed. Please try again.");
  }

  try {
    await login(email, password);
  } catch {
    return { ok: "Account created. Check your inbox to confirm your e-mail, then sign in." };
  }
  try {
    await userApi("/api/v1/users/me", { method: "PATCH", body: { displayName } });
  } catch {
    // The account works without a display name; it can be set later on the account page.
  }
  redirect(safeNext(text(form, "next")));
}

/** Sends a new confirmation e-mail to the signed-in user. The API answers the same way whether or not it was sent. */
export async function resendConfirmationAction(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  if (!email) return { error: "Sign in again to request a new link." };
  try {
    await authPost("resendConfirmationEmail", { email });
  } catch (error) {
    return failure(error, "Could not send the e-mail. Please try again later.");
  }
  return { ok: `We sent a new confirmation link to ${email}. Check your inbox and spam folder.` };
}

export async function logoutAction() {
  await clearTokens();
  redirect("/");
}

export async function updateProfileAction(_: FormState, form: FormData): Promise<FormState> {
  try {
    await userApi("/api/v1/users/me", {
      method: "PATCH",
      body: { displayName: text(form, "displayName"), bio: text(form, "bio") },
    });
  } catch (error) {
    return failure(error, "Could not save your profile.");
  }
  revalidatePath("/account");
  return { ok: "Profile saved." };
}

// ---------- Submissions ----------

/** MCP listing fields as the JSON stored on the submission; adds field errors for anything invalid. */
function readMcpDetails(form: FormData, fieldErrors: Record<string, string>): string | null {
  const url = (k: string) => {
    const v = text(form, k);
    if (v && !/^https:\/\/\S+\.\S+/.test(v)) fieldErrors[k] = "Use a full https:// address.";
    return v || null;
  };
  const category = text(form, "mcpCategory");
  if (!category) fieldErrors.mcpCategory = "Choose a category.";
  const repo = url("mcpRepo");
  const docs = url("mcpDocs");
  const remoteUrl = url("mcpRemote");
  const claudeCode = text(form, "mcpClaudeCode") || null;
  if (claudeCode && !claudeCode.startsWith("claude mcp add")) fieldErrors.mcpClaudeCode = "Start with: claude mcp add";
  let json: unknown = null;
  const rawJson = text(form, "mcpJson");
  if (rawJson) {
    try {
      json = JSON.parse(rawJson);
      if (!json || typeof json !== "object" || !("mcpServers" in json)) fieldErrors.mcpJson = "Paste a JSON object with an mcpServers key.";
    } catch {
      fieldErrors.mcpJson = "This is not valid JSON.";
    }
  }
  if (!claudeCode && !json && !remoteUrl) fieldErrors.mcpClaudeCode = "Add a Claude Code command, a local config or a remote URL.";
  const tools = text(form, "mcpTools").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 40).map((l) => {
    const i = l.indexOf(":");
    return i > 0 ? { name: l.slice(0, i).trim().slice(0, 80), description: l.slice(i + 1).trim().slice(0, 300) } : { name: l.slice(0, 80), description: "" };
  });
  if (tools.length === 0) fieldErrors.mcpTools = "List at least one tool.";
  return JSON.stringify({ category, repo, docs, remoteUrl, transports: list(form, "mcpTransports"), auth: text(form, "mcpAuth").slice(0, 200) || null, claudeCode, json, tools });
}

export async function submitProductAction(_: FormState, form: FormData): Promise<FormState> {
  const name = text(form, "name");
  const websiteUrl = text(form, "websiteUrl");
  const tagline = text(form, "tagline");
  const description = text(form, "description");
  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Enter the product name.";
  if (!/^https?:\/\/\S+\.\S+/.test(websiteUrl)) fieldErrors.websiteUrl = "Enter the full website address, starting with https://";
  if (tagline.length < 10 || tagline.length > 120) fieldErrors.tagline = "Use 10–120 characters.";
  if (description.length < 30) fieldErrors.description = "Describe the product in at least 30 characters.";
  const mcpDetails = text(form, "kind") === "mcp" ? readMcpDetails(form, fieldErrors) : null;
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  // The first line of the description becomes the short description on approval.
  const fullDescription = `${tagline}\n\n${description}`.slice(0, 3000);
  let submissionId: string;
  try {
    ({ id: submissionId } = await userApi<{ id: string }>("/api/v1/submissions", {
      method: "POST",
      body: {
        name,
        websiteUrl,
        description: fullDescription,
        categorySlug: text(form, "category") || null,
        pricing: list(form, "pricing"),
        licenseSlug: text(form, "license") || null,
        platforms: list(form, "platforms"),
        tags: commaList(text(form, "tags")).slice(0, 15),
        screenshotUrls: list(form, "screenshotUrls").slice(0, 8),
        logoUrl: text(form, "logoUrl") || null,
        suggestedAlternatives: commaList(text(form, "alternatives")).map((s) => s.toLowerCase()).slice(0, 10),
        mcpDetails,
      },
    }));
  } catch (error) {
    return failure(error, "Your submission could not be sent. Please check the fields and try again.");
  }
  // Free path: the maker adds the Alternivo badge and verifies it from the Maker dashboard before approval.
  if (text(form, "reviewSpeed") === "badge") redirect(`/maker?submitted=${submissionId}&badge=1`);
  // Paid path: marked paid only when the payment webhook confirms it.
  let checkout: string | null = null;
  try {
    checkout = await startCheckout("fastReview", submissionId);
  } catch {
    checkout = null;
  }
  redirect(checkout ?? `/maker?submitted=${submissionId}&fast=unavailable`);
}

/** Uploads one logo or screenshot for the submit form; the returned /media URL is sent with the submission. */
export async function uploadSubmissionMediaAction(form: FormData): Promise<{ error?: string; url?: string }> {
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose an image first." };
  if (file.size > 5 * 1024 * 1024) return { error: `${file.name} is larger than 5 MB.` };
  const upload = new FormData();
  upload.set("file", file, file.name);
  try {
    return await userUpload<{ url: string }>("/api/v1/submissions/media", upload);
  } catch (error) {
    return { error: failure(error, `${file.name} could not be uploaded.`).error };
  }
}

// ---------- Community actions on an application ----------

export async function setLikeAction(applicationId: string, like: boolean) {
  try {
    return await userApi<{ voted: boolean; count: number }>(`/api/v1/applications/${applicationId}/votes`, {
      method: like ? "PUT" : "DELETE",
    });
  } catch (error) {
    return { error: failure(error, "Could not save your like.").error };
  }
}

export async function setBookmarkAction(applicationId: string, save: boolean) {
  try {
    await userApi(`/api/v1/applications/${applicationId}/bookmark`, { method: save ? "PUT" : "DELETE" });
    revalidatePath("/account");
    return { saved: save };
  } catch (error) {
    return { error: failure(error, "Could not update your saved apps.").error };
  }
}

export async function setAlternativeVoteAction(relationshipId: string, vote: boolean) {
  try {
    return await userApi<{ voted: boolean; count: number }>(`/api/v1/alternatives/${relationshipId}/votes`, {
      method: vote ? "PUT" : "DELETE",
    });
  } catch (error) {
    return { error: failure(error, "Could not save your vote.").error };
  }
}

export async function createReviewAction(_: FormState, form: FormData): Promise<FormState> {
  const applicationId = text(form, "applicationId");
  const slug = text(form, "slug");
  const rating = Number(form.get("rating"));
  const title = text(form, "title");
  const body = text(form, "body");
  const fieldErrors: Record<string, string> = {};
  if (!(rating >= 1 && rating <= 5)) fieldErrors.rating = "Choose a rating.";
  if (title.length < 3) fieldErrors.title = "Add a short title.";
  if (body.length < 30) fieldErrors.body = "Write at least 30 characters.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };
  try {
    await userApi(`/api/v1/applications/${applicationId}/reviews`, {
      method: "POST",
      body: { rating, title, body, pros: text(form, "pros") || null, cons: text(form, "cons") || null },
    });
  } catch (error) {
    return failure(error, "Your review could not be posted.");
  }
  revalidatePath(`/software/${slug}`);
  return { ok: "Thanks! Your review is now live." };
}

export async function suggestAlternativeAction(_: FormState, form: FormData): Promise<FormState> {
  const slug = text(form, "slug");
  const alternativeSlug = text(form, "alternativeSlug").toLowerCase();
  if (!alternativeSlug) return { fieldErrors: { alternativeSlug: "Choose an application." } };
  try {
    await userApi(`/api/v1/applications/${encodeURIComponent(slug)}/alternatives`, {
      method: "POST",
      body: { alternativeSlug, note: text(form, "note") || null },
    });
  } catch (error) {
    return failure(error, "Your suggestion could not be sent.");
  }
  return { ok: "Thanks! Your suggestion was sent to the moderators." };
}

// ---------- Moderation ----------

export async function moderateSubmissionAction(_: FormState, form: FormData): Promise<FormState> {
  const id = text(form, "id");
  const decision = text(form, "decision");
  if (!["approve", "reject", "needs-changes"].includes(decision)) return { error: "Unknown decision." };
  try {
    await userApi(`/api/v1/admin/submissions/${id}/decision`, {
      method: "POST",
      body: { decision, note: text(form, "note") || null },
    });
  } catch (error) {
    return failure(error, "The decision could not be saved.");
  }
  revalidatePath("/admin");
  return { ok: decision === "approve" ? "Approved and published." : "Decision saved." };
}
