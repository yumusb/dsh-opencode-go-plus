import assert from "node:assert/strict";
import test from "node:test";

import { INVALID_CREDENTIAL_CODE, assertUsableApiKey, legacyAssertUsableApiKey, legacyResolveImageAttachmentAccess, legacyToolCallId } from "../lib/dsh-compat.js";

test("legacy DSH helper fallbacks preserve plain tool ids and mapped images", () => {
	assert.equal(legacyToolCallId("call_123"), "call_123");
	assert.deepEqual(
		legacyResolveImageAttachmentAccess(
			{ imageHostPath() { return "/host/image.png"; } },
			(hostPath) => `/sandbox${hostPath}`,
			{ attachmentId: "image_1" }
		),
		{ readonlyPath: "/sandbox/host/image.png" }
	);
	assert.equal(
		legacyResolveImageAttachmentAccess({}, () => "/unreachable", { attachmentId: "image_1" }),
		undefined
	);
});

test("API-key validation survives the dsh-llm 0.2.3 removal", () => {
	// Surrounding whitespace is trimmed silently, as the host helper did.
	assert.equal(legacyAssertUsableApiKey("  sk-test  ", "pkg", "REF"), "sk-test");
	for (const bad of ["   ", "sk test", "sk\tkey"]) {
		assert.throws(
			() => legacyAssertUsableApiKey(bad, "pkg", "REF"),
			(error) => error.failure?.code === INVALID_CREDENTIAL_CODE
		);
	}
	// The export is the host helper when it exists, otherwise this fallback.
	assert.equal(typeof assertUsableApiKey, "function");
	assert.equal(assertUsableApiKey("  sk-test  ", "pkg", "REF"), "sk-test");
});
