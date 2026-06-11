// Lightweight wrapper around the E-IMZO CAPIWS browser client.
// The actual library is loaded via <script> tags in index.html and exposes
// global `EIMZOClient` and `CAPIWS` objects. The user must have the
// E-IMZO desktop client installed and running on their machine.

declare global {
  // eslint-disable-next-line no-var
  var EIMZOClient: any;
  // eslint-disable-next-line no-var
  var CAPIWS: any;
}

export interface EimzoCertificate {
  disk: string;
  path: string;
  name: string;
  alias: string;
  serialNumber: string;
  validFrom: string;
  validTo: string;
  CN?: string;
  TIN?: string;
  PINFL?: string;
}

function ensureLoaded(): boolean {
  return typeof window !== "undefined" && !!(window as any).EIMZOClient;
}

export async function installApiKeys(): Promise<void> {
  if (!ensureLoaded()) throw new Error("E-IMZO klienti yuklanmagan");
  const client = (window as any).EIMZOClient;
  // Demo API keys shipped by E-IMZO for localhost; production apps must register
  // their domain at e-imzo.uz to receive keys.
  client.API_KEYS = client.API_KEYS || [
    "localhost",
    "96D0C1491615C82B9A54D9989779DF825B690748224C2B04F500F370D51827CE2644D8D4A82C18184D73AB8530BB8ED537269603F61DB0D03D2104ABF789970B",
  ];
  return new Promise((resolve, reject) => {
    client.install((event: any) => {
      if (event?.success) resolve();
      else reject(new Error(event?.reason || "install failed"));
    }, reject);
  });
}

export async function listCertificates(): Promise<EimzoCertificate[]> {
  if (!ensureLoaded()) throw new Error("E-IMZO klienti yuklanmagan");
  await installApiKeys().catch(() => undefined);
  return new Promise((resolve, reject) => {
    (window as any).EIMZOClient.listAllUserKeys(
      (item: any, index: number) => ({ id: `${item.disk}|${item.path}|${item.name}|${item.alias}`, index }),
      (id: string, cert: any) => ({
        disk: cert.disk,
        path: cert.path,
        name: cert.name,
        alias: cert.alias,
        serialNumber: cert.serialNumber,
        validFrom: cert.validFrom,
        validTo: cert.validTo,
        CN: cert.CN,
        TIN: cert.TIN,
        PINFL: cert.PINFL,
      }),
      (items: any[]) => resolve(items as EimzoCertificate[]),
      (err: any) => reject(new Error(err?.message || "listAllUserKeys failed")),
    );
  });
}

/**
 * Sign the given UTF-8 string as PKCS7 with the chosen certificate.
 * Returns the base64-encoded PKCS7 blob.
 */
export async function signString(cert: EimzoCertificate, data: string): Promise<string> {
  if (!ensureLoaded()) throw new Error("E-IMZO klienti yuklanmagan");
  return new Promise((resolve, reject) => {
    (window as any).EIMZOClient.loadKey(
      cert,
      (id: string, pass: any) => {
        (window as any).EIMZOClient.createPkcs7(
          id,
          data,
          null,
          (pkcs7: string) => resolve(pkcs7),
          (err: any) => reject(new Error(err?.message || "createPkcs7 failed")),
        );
      },
      (err: any) => reject(new Error(err?.message || "loadKey failed")),
    );
  });
}