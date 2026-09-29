import { View } from "react-native";
import { colors, test } from "../themes";
import SearchBar from "../components/searchBar";
import Button from "../components/button";
import RecentlyAddedCard from "../components/recentlyAddedCard";
import RecommendationCard from "../components/recommendationCard";

export default function HomeScreen({ navigation }: any) {
  return (
    <View style={test.styles.centerContainer}>
      <SearchBar placeholderText="Search for a book, author, or genre..." />
      <RecentlyAddedCard navigation={navigation} />
      <Button
        text="Add New Book"
        onPress={() => {
          navigation.navigate("AddBookOptions");
        }}
      />
      <RecommendationCard navigation={navigation} />
    </View>
  );
}
