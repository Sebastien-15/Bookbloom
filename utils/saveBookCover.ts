import { File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Book } from "../src/database/utils/types";

export const saveBookCover = async (
  updateField: (field: keyof Book, value: any) => void,
  image_path: string | undefined,
) => {
  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: true,
    quality: 0.8,
    aspect: [2, 3],
  });

  if (!result.canceled) {
    const originalUri = result.assets[0].uri;
    const originalName = originalUri.split("/").pop() ?? "cover";
    const extension = originalName.split(".").pop() ?? "jpg";

    const fileName = `book-cover-${Date.now()}.${extension}`;

    try {
      const sourceFile = new File(originalUri);
      const destinationFile = new File(Paths.document, fileName);

      await sourceFile.copy(destinationFile);

      if (image_path && image_path !== destinationFile.uri) {
        await deleteBookCover(image_path);
      }

      updateField("image_path", destinationFile.uri);
    } catch (error) {
      console.error("Error saving image internally:", error);
    }
  }
};

export const deleteBookCover = async (imageUri: string | null) => {
  if (!imageUri) return;

  try {
    const imageFile = new File(imageUri);

    if (imageFile.exists) {
      imageFile.delete();
    }
    console.log(`image at path ${imageUri} deleted successfully`);
  } catch (error) {
    console.error("Error deleting book cover:", error);
  }
};
