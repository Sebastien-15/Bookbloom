import { Genre } from "../../../src/database/utils/types";


describe("Genre Model", () => {
  describe("constructor", () => {
    it("should create a genre with the provided ID and name", () => {
      const genre = new Genre(1, "Fantasy");

      expect(genre._id).toBe(1);
      expect(genre.value).toBe("Fantasy");
    });

    it("should create a Genre instance", () => {
      const genre = new Genre(2, "Mystery");

      expect(genre).toBeInstanceOf(Genre);
    });

    it("should preserve different IDs and names", () => {
      const firstGenre = new Genre(10, "Science Fiction");
      const secondGenre = new Genre(20, "Romance");

      expect(firstGenre._id).toBe(10);
      expect(firstGenre.value).toBe("Science Fiction");

      expect(secondGenre._id).toBe(20);
      expect(secondGenre.value).toBe("Romance");
    });
  });
});