import { Feather } from "@expo/vector-icons";
import {
  deleteCampaign,
  listCampaigns,
  type ApiCampaignMessage,
} from "@/lib/api";
import { formatMessageTime } from "@/lib/messages";
import {
  getCurrentToken,
  getCurrentUserRole,
  isOperatorRole,
} from "@/lib/session";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Animated,
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";

type CampaignStatus = "Criada" | "Enviada";

const statusStyles: Record<
  CampaignStatus,
  { backgroundColor: string; color: string }
> = {
  Criada: { backgroundColor: "#DBEAFE", color: "#1D4ED8" },
  Enviada: { backgroundColor: "#D8F7E8", color: "#0E9F6E" },
};

export default function CampaignsScreen() {
  const isOperator = isOperatorRole(getCurrentUserRole());
  const [campaigns, setCampaigns] = useState<ApiCampaignMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCampaignId, setSelectedCampaignId] = useState<string | null>(
    null,
  );
  const actionBubbleAnimation = useRef(new Animated.Value(0)).current;
  const actionBubbleStyle = {
    opacity: actionBubbleAnimation,
    transform: [
      {
        scale: actionBubbleAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.84, 1],
        }),
      },
      {
        translateY: actionBubbleAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [8, 0],
        }),
      },
    ],
  };

  useFocusEffect(
    useCallback(() => {
      let isActive = true;

      async function loadCampaigns() {
        setIsLoading(true);

        try {
          const response = await listCampaigns(getCurrentToken());

          if (isActive) {
            setCampaigns(response);
          }
        } catch (error) {
          if (isActive) {
            setCampaigns([]);
            Alert.alert(
              "Nao foi possivel carregar campanhas",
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

      loadCampaigns();

      return () => {
        isActive = false;
      };
    }, []),
  );

  function showActionBubble(id: string) {
    if (!isOperator) {
      return;
    }

    actionBubbleAnimation.stopAnimation();
    actionBubbleAnimation.setValue(0);
    setSelectedCampaignId(id);

    Animated.spring(actionBubbleAnimation, {
      friction: 7,
      tension: 140,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  }

  function hideActionBubble(onHidden?: () => void) {
    if (!selectedCampaignId) {
      onHidden?.();
      return;
    }

    actionBubbleAnimation.stopAnimation();
    Animated.timing(actionBubbleAnimation, {
      duration: 140,
      toValue: 0,
      useNativeDriver: true,
    }).start(() => {
      setSelectedCampaignId(null);
      onHidden?.();
    });
  }

  function confirmDeleteCampaign(campaign: ApiCampaignMessage) {
    hideActionBubble(() => {
      Alert.alert(
        "Excluir campanha",
        `Deseja excluir "${campaign.title}"?`,
        [
          { style: "cancel", text: "Cancelar" },
          {
            onPress: () => handleDeleteCampaign(campaign.id),
            style: "destructive",
            text: "Excluir",
          },
        ],
      );
    });
  }

  async function handleDeleteCampaign(id: string) {
    try {
      await deleteCampaign(id, getCurrentToken());
      setCampaigns((current) =>
        current.filter((campaign) => campaign.id !== id),
      );
    } catch (error) {
      Alert.alert(
        "Nao foi possivel excluir",
        error instanceof Error
          ? error.message
          : "Tente novamente em alguns instantes.",
      );
    }
  }

  return (
    <Pressable className="flex-1 px-5 pb-3 pt-4" onPress={() => hideActionBubble()}>
      <View className="mb-5 flex-row items-center justify-between">
        <Text className="mt-1 text-[34px] font-extrabold leading-[40px] text-[#20242B]">
          Campanhas
        </Text>

        {isOperator ? (
          <Pressable
            accessibilityLabel="Criar campanha"
            className="h-12 w-12 items-center justify-center rounded-2xl border border-[#D5DBE1] bg-[#F7F9FB]"
            hitSlop={8}
            onPress={() => router.push("/create-campaign")}
          >
            <Feather color="#3F4752" name="plus" size={20} />
          </Pressable>
        ) : null}
      </View>

      <FlatList
        contentContainerStyle={{ paddingBottom: 14 }}
        data={campaigns}
        onScrollBeginDrag={() => hideActionBubble()}
        ListEmptyComponent={
          <View className="mt-12 items-center px-6">
            {isLoading ? (
              <ActivityIndicator color="#F97300" />
            ) : (
              <>
                <Feather color="#8A929A" name="send" size={34} />
                <Text className="mt-3 text-center text-[15px] font-extrabold text-[#20242B]">
                  {isOperator
                    ? "Nenhuma campanha criada"
                    : "Nenhuma campanha recebida"}
                </Text>
                <Text className="mt-1 text-center text-[13px] font-medium text-[#69727C]">
                  {isOperator
                    ? "Crie uma campanha para enviar depois pelo chat."
                    : "Campanhas aparecem aqui quando forem enviadas por mensagem."}
                </Text>
              </>
            )}
          </View>
        }
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => {
          const status: CampaignStatus = isOperator ? "Criada" : "Enviada";
          const statusStyle = statusStyles[status];
          const isMenuOpen = selectedCampaignId === item.id;

          return (
            <Pressable
              className="mb-3 overflow-hidden rounded-[8px] bg-[#F8FAFC] active:scale-[0.99]"
              onLongPress={() => showActionBubble(item.id)}
              onPress={() => hideActionBubble()}
            >
              {isMenuOpen ? (
                <Animated.View
                  className="absolute right-3 top-3 z-10 h-12 w-12 items-center justify-center rounded-full bg-white shadow-md"
                  style={actionBubbleStyle}
                >
                  <Pressable
                    accessibilityLabel="Excluir campanha"
                    className="h-10 w-10 items-center justify-center rounded-full active:scale-[0.96]"
                    hitSlop={8}
                    onPress={() => confirmDeleteCampaign(item)}
                  >
                    <Feather color="#DC2626" name="trash-2" size={18} />
                  </Pressable>
                </Animated.View>
              ) : null}

              <View className="h-24 justify-end overflow-hidden bg-[#FF5A00]">
                {item.imageUrl ? (
                  <>
                    <Image
                      resizeMode="cover"
                      source={{ uri: item.imageUrl }}
                      style={StyleSheet.absoluteFillObject}
                    />
                    <View
                      className="bg-black/20"
                      style={StyleSheet.absoluteFillObject}
                    />
                  </>
                ) : (
                  <>
                    <View style={styles.redGlow} />
                    <View style={styles.orangeGlow} />
                  </>
                )}
              </View>

              <View className="px-4 py-4">
                <View className="flex-row items-start justify-between">
                  <View className="mr-3 flex-1">
                    <Text
                      className="text-[17px] font-extrabold leading-6 text-[#20242B]"
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text
                      className="mt-1 text-[13px] font-medium leading-[18px] text-[#69727C]"
                      numberOfLines={1}
                    >
                      {item.description}
                    </Text>
                  </View>

                  <View
                    className="min-w-[68px] items-center rounded-full px-3 py-1"
                    style={{ backgroundColor: statusStyle.backgroundColor }}
                  >
                    <Text
                      className="text-[11px] font-extrabold"
                      style={{ color: statusStyle.color }}
                    >
                      {status}
                    </Text>
                  </View>
                </View>

                <Text className="mt-4 text-[11px] font-semibold text-[#20242B]">
                  Criada por {item.sender.name} -{" "}
                  {formatMessageTime(item.createdAt)}
                </Text>

                {item.url ? (
                  <View className="mt-3 flex-row items-center rounded-[8px] bg-white px-3 py-2">
                    <Feather color="#F97300" name="link" size={14} />
                    <Text
                      className="ml-2 flex-1 text-[11px] font-bold text-[#F97300]"
                      numberOfLines={1}
                    >
                      {item.url}
                    </Text>
                  </View>
                ) : null}
              </View>
            </Pressable>
          );
        }}
        showsVerticalScrollIndicator={false}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  orangeGlow: {
    backgroundColor: "#FF7A00",
    borderRadius: 120,
    height: 170,
    left: -30,
    opacity: 0.85,
    position: "absolute",
    top: -80,
    width: 210,
  },
  redGlow: {
    backgroundColor: "#F40045",
    borderRadius: 140,
    bottom: -95,
    height: 180,
    opacity: 0.8,
    position: "absolute",
    right: -45,
    width: 250,
  },
});
