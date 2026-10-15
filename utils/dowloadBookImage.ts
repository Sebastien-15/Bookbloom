import { File, Paths } from "expo-file-system";

export const downloadCover = async (
  isbn: string,
  url: string | null,
): Promise<string | null> => {
  if (!url) return null;

  try {
    const ext = url.split("?")[0].split(".").pop()?.toLowerCase();
    const fileName = `${isbn}.${ext && ext.length <= 4 ? ext : "jpg"}`;

    // Destination in the permanent document directory
    const destinationFile = new File(Paths.document, fileName);

    // Skip the download if this cover was already saved
    if (destinationFile.exists) return destinationFile.uri;

    await File.downloadFileAsync(url, destinationFile);

    return destinationFile.uri;
  } catch (error) {
    console.error("Error saving image internally:", error);
    return null; // a missing cover shouldn't break the scan
  }
};
