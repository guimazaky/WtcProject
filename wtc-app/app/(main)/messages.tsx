import { Feather } from "@expo/vector-icons";
import { listConversations } from "@/lib/api";
import { mapApiConversation, type Conversation } from "@/lib/messages";
import { getCurrentToken } from "@/lib/session";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

const filters = ["Todas", "Nao lidas", "Importantes", "Arquivadas"];
const enabledFilters = ["Todas", "Nao lidas"];

export default function MessagesScreen() {
  const [activeFilter, setActiveFilter] = useState(filters[0]);
  const [search, setSearch] = useState("");
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadConversations() {
        setIsLoading(true);

        try {
          const response = await listConversations(getCurrentToken());

          if (isActive) {
            setConversations(response.map(mapApiConversation));
          }
        } catch (error) {
          if (isActive) {
            setConversations([]);
            Alert.alert(
              "Nao foi possivel carregar conversas",
              error instanceof Error
                ? error.message
                : "Tente novamente em alguns instantes.",
            );
          }
        } finally {
          if (isActive) {
            setIsLoading(false);
          }
        }
      }

      loadConversations();

      return () => {
        isActive = false;
      };
    }, []),
  );

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();

    return conversations.filter((conversation) => {
      const matchesFilter =
        activeFilter === "Nao lidas" ? conversation.unread > 0 : true;
      const matchesSearch =
        !query ||
        `${conversation.name} ${conversation.phone} ${conversation.lastMessage}`
          .toLowerCase()
          .includes(query);

      return matchesFilter && matchesSearch;
    });
  }, [activeFilter, conversations, search]);

  return (
    <View className="flex-1 px-5 pb-3 pt-4">
      <View className="mb-5 flex-row items-center justify-between">
        <View>
          <Text className="mt-1 text-[34px] font-extrabold leading-[40px] text-[#20242B]">
            Mensagens
          </Text>
        </View>

        <View className="flex-row gap-2">
          <Pressable
            accessibilityLabel="Adicionar usuario"
            className="h-12 w-12 items-center justify-center rounded-2xl border border-[#D5DBE1] bg-[#F7F9FB]"
            hitSlop={8}
            onPress={() => router.push("/add-client")}
          >
            <Feather color="#3F4752" name="user-plus" size={19} />
          </Pressable>
        </View>
      </View>

      <View className="mb-4 h-[54px] flex-row items-center rounded-2xl border border-[#D9DFE5] bg-[#F8FAFC] px-4">
        <Feather color="#68727D" name="search" size={20} />
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          className="ml-3 flex-1 p-0 text-[15px] font-medium text-[#20242B]"
          onChangeText={setSearch}
          placeholder="Buscar conversa"
          placeholderTextColor="#7F8790"
          returnKeyType="search"
          value={search}
        />
      </View>

      <View className="mb-4 flex-row gap-2">
        {filters.map((filter) => {
          const isActive = filter === activeFilter;
          const isEnabled = enabledFilters.includes(filter);

          return (
            <Pressable
              className={`h-10 flex-1 items-center justify-center rounded-2xl border ${
                isActive
                  ? "border-[#F97300] bg-[#F97300]"
                  : "border-[#DAE0E6] bg-[#F7F9FB]"
              }`}
              disabled={!isEnabled}
              key={filter}
              onPress={() => setActiveFilter(filter)}
              style={!isEnabled ? { opacity: 0.45 } : undefined}
            >
              <Text
                className={`text-[12px] font-bold ${
                  isActive ? "text-white" : "text-[#5E6873]"
                }`}
                numberOfLines={1}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        contentContainerStyle={{ paddingBottom: 14 }}
        data={filteredConversations}
        ListEmptyComponent={
          <View className="mt-12 items-center px-6">
            {isLoading ? (
              <ActivityIndicator color="#F97300" />
            ) : (
              <>
                <Feather color="#8A929A" name="message-circle" size={34} />
                <Text className="mt-3 text-center text-[15px] font-extrabold text-[#20242B]">
                  Nenhuma conversa ainda
                </Text>
                <Text className="mt-1 text-center text-[13px] font-medium text-[#69727C]">
                  Adicione um usuario e envie a primeira mensagem.
                </Text>
              </>
            )}
          </View>
        }
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            className="mb-3 h-25 justify-center rounded-md bg-[#F8FAFC] px-4 py-4 active:scale-[0.99]"
            onPress={() =>
              router.push({
                pathname: "/conversation/[id]",
                params: { id: item.id },
              })
            }
          >
            <View className="flex-row items-center">
              <View className="h-16 w-16 items-center justify-center rounded-full bg-[#E5ECF3]">
                <Text className="text-2xl font-medium text-[#2F5F8F]">
                  {item.initials}
                </Text>
              </View>

              <View className="ml-3 flex-1 flex-row items-center justify-between">
                <View className="mr-3 flex-1">
                  <Text
                    className="text-lg font-extrabold text-[#20242B]"
                    numberOfLines={1}
                  >
                    {item.name}
                  </Text>
                  <Text
                    className="mt-1 text-[13px] font-medium leading-[18px] text-[#69727C]"
                    numberOfLines={1}
                  >
                    {item.lastMessage}
                  </Text>
                </View>

                <View className="h-14 w-16 items-end justify-start">
                  <Text className="text-[12px] font-semibold text-[#7B858F]">
                    {item.time}
                  </Text>
                  {item.unread ? (
                    <View className="mt-2 h-6 min-w-6 items-center justify-center rounded-full bg-[#F97300] px-2">
                      <Text className="text-[11px] font-extrabold text-white">
                        {item.unread}
                      </Text>
                    </View>
                  ) : (
                    <View className="mt-2 h-6 min-w-6 px-2" />
                  )}
                </View>
              </View>
            </View>
          </Pressable>
        )}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}
