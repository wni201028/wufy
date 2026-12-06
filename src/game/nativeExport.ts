import { Directory, Encoding, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

/** Nothing is uploaded automatically: Android opens the player's own share sheet. */
export async function shareNativeSave(json: string, filename: string) {
  // Keep only this export, rather than leaving old private stories in the cache.
  await clearNativeExports();
  const result = await Filesystem.writeFile({
    path: `exports/${filename}`,
    data: json,
    directory: Directory.Cache,
    encoding: Encoding.UTF8,
    recursive: true,
  });
  try {
    await Share.share({
      title: "My COUV keepsakes",
      url: result.uri,
      dialogTitle: "Save your COUV keepsakes",
    });
  } catch (error) {
    // Dismissing the system chooser is not an export failure.
    if (!(error instanceof Error) || !/cancel|dismiss/i.test(error.message))
      throw error;
  }
  // Android dispatches the chooser before the receiving app reads the file.
  // Keep this file in private cache until the next export or local-data deletion.
}

export async function clearNativeExports() {
  try {
    await Filesystem.rmdir({
      directory: Directory.Cache,
      path: "exports",
      recursive: true,
    });
  } catch (error) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? error.code
        : null;
    const missing =
      code === "OS-PLUG-FILE-0008" ||
      (error instanceof Error &&
        /not exist|no such|ENOENT/i.test(error.message));
    if (!missing) throw error;
  }
}
