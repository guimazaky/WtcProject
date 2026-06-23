import { listMessageUsers, startConversation, type ApiUser } from "@/lib/api";
import {
  getCurrentToken,
  getCurrentUserRole,
  isOperatorRole,
} from "@/lib/session";
import { Feather } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (!parts.length) {
    return "WT";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatRole(role: ApiUser["role"]) {
  return role === "operador" ? "Operador" : "Cliente";
}

function isOperatorUser(user: ApiUser) {
  return user.role === "operador";
}

export default function AddClientScreen() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [selectedUser, setSelectedUser] = useState<ApiUser | null>(null);
  const [search, setSearch] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const isOperator = isOperatorRole(getCurrentUserRole());

  useEffect(() => {
    let isActive = true;

    async function loadUsers() {
      setIsLoading(true);

      try {
        const response = await listMessageUsers(getCurrentToken());

        if (isActive) {
          const availableUsers = isOperator
            ? response
            : response.filter(isOperatorUser);

          setUsers(availableUsers);
          setSelectedUser((current) =>
            current && availableUsers.some((user) => user.id === current.id)
              ? current
              : null,
          );
        }
      } catch (error) {
        Alert.alert(
          "Nao foi possivel carregar usuarios",
          error instanceof Error
            ? error.message
            : "Tente novamente em alguns instantes.",
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadUsers();

    return () => {
      isActive = false;
    };
  }, [isOperator]);

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) {
      return users;
    }

    return users.filter((user) =>
      `${user.name} ${user.email} ${user.phone}`.toLowerCase().includes(query),
    );
  }, [search, users]);

  async function handleStartConversation() {
    if (!selectedUser) {
      Alert.alert("Selecione um usuario", "Escolha com quem deseja conversar.");
      return;
    }

    setIsSending(true);

    try {
      await startConversation(
        {
          recipientId: selectedUser.id,
        },
        getCurrentToken(),
      );

      router.replace("/messages");
    } catch (error) {
      Alert.alert(
        "Nao foi possivel iniciar",
        error instanceof Error
          ? error.message
          : "Tente novamente em alguns instantes.",
      );
    } finally {
      setIsSending(false);
    }
  }

  return (
    <View className="flex-1 bg-white px-5 pb-3 pt-4">
      <View className="mb-5 flex-row items-center justify-between">
        <Pressable
          accessibilityLabel="Voltar"
          className="h-10 w-10 items-center justify-center rounded-full bg-[#F7F9FB]"
          onPress={() => router.back()}
        >
          <Feather color="#3F4752" name="chevron-left" size={20} />
        </Pressable>
        <Text className="text-[22px] font-extrabold text-[#20242B]">
          Nova conversa
        </Text>
        <View className="h-10 w-10" />
      </View>

      <View className="mb-4 h-[54px] flex-row items-center rounded-2xl border border-[#D9DFE5] bg-[#F8FAFC] px-4">
        <Feather color="#68727D" name="search" size={20} />
        <TextInput
          autoCapitalize="none"
          autoCorrect={false}
          className="ml-3 flex-1 p-0 text-[15px] font-medium text-[#20242B]"
          onChangeText={setSearch}
          placeholder="Buscar por nome, email ou numero"
          placeholderTextColor="#7F8790"
          returnKeyType="search"
          value={search}
        />
      </View>

      <FlatList
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 12 }}
        data={filteredUsers}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <View className="mt-12 items-center px-6">
            {isLoading ? (
              <ActivityIndicator color="#F97300" />
            ) : (
              <>
                <Feather color="#8A929A" name="users" size={34} />
                <Text className="mt-3 text-center text-[15px] font-extrabold text-[#20242B]">
                  {isOperator
                    ? "Nenhum usuario encontrado"
                    : "Nenhum operador encontrado"}
                </Text>
              </>
            )}
          </View>
        }
        renderItem={({ item }) => {
          const isSelected = selectedUser?.id === item.id;

          return (
            <Pressable
              className={`mb-3 min-h-[76px] flex-row items-center rounded-md border px-4 py-3 active:scale-[0.99] ${
                isSelected
                  ? "border-[#F97300] bg-[#FFF5ED]"
                  : "border-transparent bg-[#F8FAFC]"
              }`}
              onPress={() => setSelectedUser(item)}
            >
              <View className="h-12 w-12 items-center justify-center rounded-full bg-[#E5ECF3]">
                <Text className="text-[17px] font-medium text-[#2F5F8F]">
                  {getInitials(item.name)}
                </Text>
              </View>

              <View className="ml-3 flex-1">
                <Text
                  className="text-[16px] font-extrabold text-[#20242B]"
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
                <Text
                  className="mt-1 text-[12px] font-semibold text-[#69727C]"
                  numberOfLines={1}
                >
                  {formatRole(item.role)} - {item.email || item.phone}
                </Text>
              </View>

              {isSelected ? (
                <Feather color="#F97300" name="check-circle" size={20} />
              ) : null}
            </Pressable>
          );
        }}
        showsVerticalScrollIndicator={false}
      />

      <View className="border-t border-[#E4E8EC] bg-white pt-3">
        <Pressable
          className={`mt-3 h-12 items-center justify-center rounded-full ${
            selectedUser && !isSending ? "bg-[#F97300]" : "bg-[#E3E7EB]"
          }`}
          disabled={!selectedUser || isSending}
          onPress={handleStartConversation}
        >
          {isSending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text className="text-[15px] font-extrabold text-white">
              Adicionar
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}
