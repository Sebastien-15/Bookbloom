import { File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Bookshelf } from "../src/database/utils/types";

export const saveBookshelfCover = async (
  updateField: (field: keyof Bookshelf, value: any) => void,
  image_path: string | undefined,
) => {
  const result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: true,
    quality: 0.8,
    aspect: [1, 1],
  });

  if (!result.canceled) {
    const originalUri = result.assets[0].uri;
    const originalName = originalUri.split("/").pop() ?? "cover";
    const extension = originalName.split(".").pop() ?? "jpg";

    const fileName = `bookshelf-cover-${Date.now()}.${extension}`;

    try {
      const sourceFile = new File(originalUri);
      const destinationFile = new File(Paths.document, fileName);

      await sourceFile.copy(destinationFile);

      if (image_path && image_path !== destinationFile.uri) {
        await deleteBookshelfCover(image_path);
      }

      updateField("image_path", destinationFile.uri);
    } catch (error) {
      console.error("Error saving image internally:", error);
    }
  }
};

export const deleteBookshelfCover = async (imageUri: string | null) => {
  if (!imageUri) return;

  try {
    const imageFile = new File(imageUri);

    if (imageFile.exists) {
      imageFile.delete();
    }

    console.log(`image at path ${imageUri} deleted successfully`);
  } catch (error) {
    console.error("Error deleting bookshelf cover:", error);
  }
};
