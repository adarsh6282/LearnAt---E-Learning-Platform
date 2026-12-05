import crypto from "crypto";

export const verifySignature = (
  body: string | Buffer,
  signature: string,
  secret: string
): boolean => {

  if (!/^[a-f0-9]{64}$/i.test(signature)) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac("sha256", secret)
    .update(body)
    .digest();

  return crypto.timingSafeEqual(
    expectedSignature,
    Buffer.from(signature, "hex")
  );
};