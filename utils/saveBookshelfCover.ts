import { File, Paths } from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { Bookshelf } from "../src/database/utils/types";

export const saveBookshelfCover = async (
  updateField: (field: keyof Bookshelf, value: any) => void,
) => {
  let result = await ImagePicker.launchImageLibraryAsync({
    allowsEditing: true,
    quality: 0.8,
    aspect: [1, 1],
  });

  if (!result.canceled) {
    const originalUri = result.assets[0].uri;
    const fileName = originalUri.split("/").pop();

    try {
      // 1. Create a File instance pointing to the image in the temporary cache
      const sourceFile = new File(originalUri);

      // 2. Create a File instance pointing to the new permanent destination
      // (Paths.document automatically gets the right directory for iOS/Android)
      const destinationFile = new File(Paths.document, fileName);

      // 3. Copy the file to the new location
      await sourceFile.copy(destinationFile);

      // 4. Save destinationFile.uri to your SQLite database
      updateField("image_path", destinationFile.uri);
    } catch (error) {
      console.error("Error saving image internally:", error);
    }
  }
};
