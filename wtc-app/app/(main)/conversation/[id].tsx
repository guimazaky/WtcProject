import { Feather } from "@expo/vector-icons";
import {
  deleteMessage,
  getConversation,
  listCampaigns,
  sendCampaignMessage,
  sendMessage,
  type ApiCampaignMessage,
} from "@/lib/api";
import {
  getInitials,
  mapApiMessage,
  type ChatMessage,
  type Conversation,
} from "@/lib/messages";
import {
  getCurrentToken,
  getCurrentUser,
  getCurrentUserRole,
  isOperatorRole,
} from "@/lib/session";
import * as ImagePicker from "expo-image-picker";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Alert,
  Animated,
  Dimensions,
  FlatList,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type FeatherIconName = keyof typeof Feather.glyphMap;

function IconButton({
  icon,
  label,
  onPress,
}: {
  icon: FeatherIconName;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      className="h-11 w-11 items-center justify-center rounded-full bg-[#F8FAFC] active:scale-[0.98]"
      hitSlop={8}
      onPress={onPress}
    >
      <Feather color="#3F4752" name={icon} size={20} />
    </Pressable>
  );
}

function CampaignBannerPreview({
  description = "Campanha enviada por mensagem.",
  imageUrl,
  title = "Campanha Especial WTC",
  url,
}: {
  description?: string;
  imageUrl?: string;
  title?: string;
  url?: string;
}) {
  return (
    <View className="w-[276px] overflow-hidden rounded-[8px] border border-[#E1E6EB] bg-[#F8FAFC]">
      <View className="h-28 justify-end overflow-hidden bg-[#FF5A00]">
        {imageUrl ? (
          <>
            <Image
              resizeMode="cover"
              source={{ uri: imageUrl }}
              style={StyleSheet.absoluteFillObject}
            />
            <View
              className="bg-black/25"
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

      <View className="px-4 py-3">
        <View className="flex-row items-start justify-between">
          <Text
            className="mr-3 flex-1 text-[16px] font-extrabold leading-5 text-[#20242B]"
            numberOfLines={2}
          >
            {title}
          </Text>

          <View className="min-w-[68px] items-center rounded-full bg-[#D8F7E8] px-3 py-1">
            <Text className="text-[11px] font-extrabold text-[#0E9F6E]">
              Enviada
            </Text>
          </View>
        </View>

        <Text
          className="mt-1.5 text-[12px] font-medium leading-4 text-[#69727C]"
          numberOfLines={2}
        >
          {description}
        </Text>

        {url ? (
          <View className="mt-2 flex-row items-center rounded-[8px] bg-white px-3 py-2">
            <Feather color="#F97300" name="link" size={14} />
            <Text
              className="ml-2 flex-1 text-[11px] font-bold text-[#F97300]"
              numberOfLines={1}
            >
              {url}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

function MessageBubble({
  message,
  onOpenImage,
  currentUserId,
  onCloseActions,
  onLongPress,
}: {
  message: ChatMessage;
  onOpenImage: (uri: string) => void;
  currentUserId: string;
  onCloseActions: () => void;
  onLongPress: (anchor: {
    height: number;
    pageX: number;
    pageY: number;
    width: number;
  }) => void;
}) {
  const isMine = message.senderId === currentUserId;
  const isBanner = message.attachment?.type === "banner";
  const imageUri =
    message.attachment?.type === "image" ? message.attachment.uri : undefined;
  const isImageOnly = Boolean(imageUri);
  const isStandaloneMedia = isImageOnly || isBanner;
  const showBubbleText = Boolean(message.text) && !isImageOnly && !isBanner;
  const pressScale = useRef(new Animated.Value(1)).current;
  const didLongPress = useRef(false);
  const bubbleFrameRef = useRef<View>(null);

  const animatePressScale = (toValue: number) => {
    Animated.spring(pressScale, {
      friction: 8,
      tension: 180,
      toValue,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View
      className={`mb-3 ${isMine ? "items-end" : "items-start"}`}
      style={{
        overflow: "visible",
        transform: [{ scale: pressScale }],
      }}
    >
      <Pressable
        delayLongPress={220}
        onLongPress={() => {
          didLongPress.current = true;
          bubbleFrameRef.current?.measureInWindow((pageX, pageY, width, height) => {
            onLongPress({ height, pageX, pageY, width });
          });
        }}
        onPress={() => {
          if (didLongPress.current) {
            didLongPress.current = false;
            return;
          }

          onCloseActions();
        }}
        onPressIn={() => animatePressScale(0.96)}
        onPressOut={() => animatePressScale(1)}
      >
        <View
          collapsable={false}
          ref={bubbleFrameRef}
          className={`max-w-[82%] rounded-[8px] ${
            isStandaloneMedia
              ? "bg-transparent p-0"
              : `${isMine ? "bg-[#F97300]" : "bg-[#F1F4F7]"} px-3 py-2`
          }`}
        >
          {message.attachment ? (
            <>
              {imageUri ? (
                <Pressable
                  accessibilityLabel="Abrir foto"
                  className="overflow-hidden rounded-[8px] border border-[#D9DFE5] bg-white p-1 active:scale-[0.99]"
                  onPress={() => onOpenImage(imageUri)}
                >
                  <Image
                    className="h-44 w-60 rounded-[6px]"
                    resizeMode="cover"
                    source={{ uri: imageUri }}
                  />
                </Pressable>
              ) : null}

              {isBanner ? (
                <CampaignBannerPreview
                  description={message.attachment?.description}
                  imageUrl={message.attachment?.uri}
                  title={message.attachment?.title}
                  url={message.attachment?.url}
                />
              ) : null}
            </>
          ) : null}

          {showBubbleText ? (
            <Text
              className={`text-[14px] font-medium leading-5 ${
                isMine ? "text-white" : "text-[#20242B]"
              }`}
            >
              {message.text}
            </Text>
          ) : null}

          {!isBanner ? (
            <Text
              className={`mt-1 text-right text-[10px] font-semibold ${
                isImageOnly
                  ? "text-[#7B858F]"
                  : isMine
                    ? "text-white/80"
                    : "text-[#7B858F]"
              }`}
            >
              {message.time}
            </Text>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const currentUser = getCurrentUser();
  const currentUserId = currentUser?.id ?? "";
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messageText, setMessageText] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAttachOpen, setIsAttachOpen] = useState(false);
  const [isCampaignPickerOpen, setIsCampaignPickerOpen] = useState(false);
  const [campaigns, setCampaigns] = useState<ApiCampaignMessage[]>([]);
  const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(false);
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const [keyboardInset, setKeyboardInset] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
    null,
  );
  const [messageActionPosition, setMessageActionPosition] = useState<{
    left: number;
    top: number;
  } | null>(null);
  const messageActionAnimation = useRef(new Animated.Value(0)).current;

  const canSend = messageText.trim().length > 0 && !isSending;
  const isOperator = isOperatorRole(getCurrentUserRole());
  const listData = useMemo(() => [...messages].reverse(), [messages]);
  const selectedMessage = useMemo(
    () => messages.find((message) => message.id === selectedMessageId) ?? null,
    [messages, selectedMessageId],
  );
  const messageActionStyle = {
    opacity: messageActionAnimation,
    transform: [
      {
        scale: messageActionAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [0.84, 1],
        }),
      },
      {
        translateY: messageActionAnimation.interpolate({
          inputRange: [0, 1],
          outputRange: [8, 0],
        }),
      },
    ],
  };

  useEffect(() => {
    let isActive = true;

    async function loadConversation() {
      try {
        const response = await getConversation(id, getCurrentToken());

        if (!isActive) {
          return;
        }

        setConversation({
          id: response.id,
          name: response.participant.name,
          phone: response.participant.phone,
          lastMessage: response.messages.at(-1)?.text ?? "",
          time: "",
          initials: getInitials(response.participant.name),
          avatar: "",
          unread: 0,
          messages: response.messages.map(mapApiMessage),
        });
        setMessages(response.messages.map(mapApiMessage));
      } catch {
        if (isActive) {
          setConversation(null);
          setMessages([]);
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    setIsLoading(true);
    loadConversation();
    const refreshInterval = setInterval(loadConversation, 5000);

    return () => {
      isActive = false;
      clearInterval(refreshInterval);
    };
  }, [id]);

  useEffect(() => {
    const showSubscription = Keyboard.addListener("keyboardDidShow", (event) => {
      setKeyboardInset(event.endCoordinates.height);
    });
    const hideSubscription = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardInset(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  const appendMessage = (message: Omit<ChatMessage, "id" | "time">) => {
    const now = new Date();

    setMessages((current) => [
      ...current,
      {
        ...message,
        id: `${Date.now()}`,
        time: now.toLocaleTimeString("pt-BR", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      },
    ]);
  };

  const sendTextMessage = () => {
    const text = messageText.trim();

    if (!text || isSending) {
      return;
    }

    setIsSending(true);

    sendMessage(id, { text }, getCurrentToken())
      .then((message) => {
        setMessages((current) => [...current, mapApiMessage(message)]);
        setMessageText("");
      })
      .catch((error) => {
        Alert.alert(
          "Nao foi possivel enviar",
          error instanceof Error
            ? error.message
            : "Tente novamente em alguns instantes.",
        );
      })
      .finally(() => setIsSending(false));
  };

  const showMessageActions = (
    messageId: string,
    anchor: {
      height: number;
      pageX: number;
      pageY: number;
      width: number;
    },
  ) => {
    const windowWidth = Dimensions.get("window").width;
    const left = Math.max(
      12,
      Math.min(anchor.pageX + anchor.width - 48, windowWidth - 60),
    );
    const top = Math.max(72, anchor.pageY - 56);

    messageActionAnimation.stopAnimation();
    messageActionAnimation.setValue(0);
    setMessageActionPosition({ left, top });
    setSelectedMessageId(messageId);

    Animated.spring(messageActionAnimation, {
      friction: 7,
      tension: 140,
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const hideMessageActions = (onHidden?: () => void) => {
    if (!selectedMessageId) {
      setMessageActionPosition(null);
      onHidden?.();
      return;
    }

    messageActionAnimation.stopAnimation();
    Animated.timing(messageActionAnimation, {
      duration: 140,
      toValue: 0,
      useNativeDriver: true,
    }).start(() => {
      setSelectedMessageId(null);
      setMessageActionPosition(null);
      onHidden?.();
    });
  };

  const confirmDeleteMessage = (message: ChatMessage) => {
    hideMessageActions(() => {
      Alert.alert("Excluir mensagem", "Deseja excluir esta mensagem?", [
        { style: "cancel", text: "Cancelar" },
        {
          onPress: () => handleDeleteMessage(message.id),
          style: "destructive",
          text: "Excluir",
        },
      ]);
    });
  };

  const handleDeleteMessage = async (messageId: string) => {
    try {
      await deleteMessage(id, messageId, getCurrentToken());
      setMessages((current) =>
        current.filter((message) => message.id !== messageId),
      );
    } catch (error) {
      Alert.alert(
        "Nao foi possivel excluir",
        error instanceof Error
          ? error.message
          : "Tente novamente em alguns instantes.",
      );
    }
  };

  const pickMedia = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permissao necessaria", "Autorize o acesso as imagens.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: false,
      mediaTypes: ["images", "videos"],
      quality: 1,
    });

    if (!result.canceled) {
      appendMessage({
        attachment: {
          title: result.assets[0].fileName ?? "Imagem anexada",
          type: "image",
          uri: result.assets[0].uri,
        },
        senderId: currentUserId,
      });
      setIsAttachOpen(false);
    }
  };

  const openCamera = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permissao necessaria", "Autorize o acesso a camera.");
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: false,
      mediaTypes: ["images"],
      quality: 0.9,
    });

    if (!result.canceled) {
      appendMessage({
        attachment: {
          title: "Foto da camera",
          type: "image",
          uri: result.assets[0].uri,
        },
        senderId: currentUserId,
      });
    }
  };

  const openCampaignPicker = () => {
    setIsAttachOpen(false);
    setIsCampaignPickerOpen(true);
    setIsLoadingCampaigns(true);

    listCampaigns(getCurrentToken())
      .then(setCampaigns)
      .catch((error) => {
        Alert.alert(
          "Nao foi possivel carregar campanhas",
          error instanceof Error
            ? error.message
            : "Tente novamente em alguns instantes.",
        );
      })
      .finally(() => setIsLoadingCampaigns(false));
  };

  const sendCampaign = (campaign: ApiCampaignMessage) => {
    sendCampaignMessage(
      id,
      {
        campaignId: campaign.id,
        imageUrl: campaign.imageUrl,
        url: campaign.url,
      },
      getCurrentToken(),
    )
      .then((message) => {
        setMessages((current) => [...current, mapApiMessage(message)]);
        setIsCampaignPickerOpen(false);
      })
      .catch((error) => {
        Alert.alert(
          "Nao foi possivel enviar",
          error instanceof Error
            ? error.message
            : "Tente novamente em alguns instantes.",
        );
      });
  };

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <Text className="text-center text-lg font-extrabold text-[#20242B]">
          Carregando conversa...
        </Text>
      </View>
    );
  }

  if (!conversation) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <Text className="text-center text-lg font-extrabold text-[#20242B]">
          Conversa nao encontrada
        </Text>
        <Pressable
          className="mt-5 h-12 items-center justify-center rounded-full bg-[#F97300] px-6"
          onPress={() => router.back()}
        >
          <Text className="text-[15px] font-extrabold text-white">Voltar</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
      keyboardVerticalOffset={0}
    >
      <View className="flex-1">
        <View
          className="z-20 border-b border-[#E4E8EC] bg-white px-4 pb-3 pt-2"
          style={{ elevation: 20 }}
        >
          <View className="flex-row items-center">
            <IconButton
              icon="chevron-left"
              label="Voltar"
              onPress={router.back}
            />

            <View className="ml-3 h-12 w-12 items-center justify-center rounded-full bg-[#E5ECF3]">
              <Text className="text-[17px] font-medium text-[#2F5F8F]">
                {conversation.initials}
              </Text>
            </View>

            <View className="ml-3 flex-1">
              <Text
                className="text-[17px] font-extrabold text-[#20242B]"
                numberOfLines={1}
              >
                {conversation.name}
              </Text>
              <Text
                className="mt-1 text-[12px] font-semibold text-[#69727C]"
                numberOfLines={1}
              >
                {conversation.phone}
              </Text>
            </View>

            <IconButton
              icon="more-vertical"
              label="Mais opcoes"
              onPress={() => setIsMenuOpen((current) => !current)}
            />
          </View>

          {isMenuOpen ? (
            <View className="absolute right-4 top-14 z-10 w-52 rounded-[8px] border border-[#E0E5EA] bg-white p-2 shadow-sm">
              <Pressable
                className="h-11 flex-row items-center rounded-[8px] px-3 active:bg-[#F8FAFC]"
                onPress={() => {
                  setIsMenuOpen(false);
                  Alert.alert(
                    "Dados do grupo",
                    `${conversation.name}\n${conversation.phone}`
                  );
                }}
              >
                <Feather color="#3F4752" name="users" size={17} />
                <Text className="ml-3 text-[13px] font-extrabold text-[#20242B]">
                  Ver dados do grupo
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>

        <FlatList
          contentContainerStyle={{ paddingHorizontal: 20, paddingVertical: 18 }}
          data={listData}
          inverted
          keyExtractor={(item) => item.id}
          onScrollBeginDrag={() => hideMessageActions()}
          renderItem={({ item }) => (
            <MessageBubble
              currentUserId={currentUserId}
              message={item}
              onCloseActions={() => hideMessageActions()}
              onLongPress={(anchor) => showMessageActions(item.id, anchor)}
              onOpenImage={setSelectedImageUri}
            />
          )}
          showsVerticalScrollIndicator={false}
        />

        <View
          className="border-t border-[#E4E8EC] bg-white px-4 pb-3 pt-3"
          style={{ marginBottom: Platform.OS === "android" ? keyboardInset : 0 }}
        >
          {isAttachOpen ? (
            <View className="mb-3 rounded-[8px] border border-[#E0E5EA] bg-[#F8FAFC] p-2">
              <Pressable
                className="h-11 flex-row items-center rounded-[8px] px-3 active:bg-white"
                onPress={pickMedia}
              >
                <Feather color="#F97300" name="paperclip" size={18} />
                <Text className="ml-3 text-[13px] font-extrabold text-[#20242B]">
                  Enviar arquivo ou imagem
                </Text>
              </Pressable>
              {isOperator ? (
                <Pressable
                  className="h-11 flex-row items-center rounded-[8px] px-3 active:bg-white"
                  onPress={openCampaignPicker}
                >
                  <Feather color="#F97300" name="send" size={18} />
                  <Text className="ml-3 text-[13px] font-extrabold text-[#20242B]">
                    Enviar campanha
                  </Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}

          <View className="flex-row items-end">
            <IconButton
              icon="plus"
              label="Anexar"
              onPress={() => setIsAttachOpen((current) => !current)}
            />

            <View className="mx-2 max-h-32 min-h-11 flex-1 justify-center rounded-[8px] border border-[#D9DFE5] bg-[#F8FAFC] px-3 py-2">
              <TextInput
                className="p-0 text-[15px] font-medium text-[#20242B]"
                multiline
                onChangeText={setMessageText}
                placeholder="Mensagem"
                placeholderTextColor="#7F8790"
                value={messageText}
              />
            </View>

            <View className="mr-2">
              <IconButton
                icon="camera"
                label="Abrir camera"
                onPress={openCamera}
              />
            </View>

            <Pressable
              accessibilityLabel="Enviar mensagem"
              className={`h-11 w-11 items-center justify-center rounded-full active:scale-[0.98] ${
                canSend ? "bg-[#F97300]" : "bg-[#E3E7EB]"
              }`}
              disabled={!canSend}
              hitSlop={8}
              onPress={sendTextMessage}
            >
              <Feather
                color={canSend ? "#FFFFFF" : "#8A929A"}
                name={isSending ? "clock" : "send"}
                size={18}
              />
            </Pressable>
          </View>
        </View>
      </View>

      <Modal
        animationType="none"
        transparent
        visible={Boolean(selectedMessage && messageActionPosition)}
        onRequestClose={() => hideMessageActions()}
      >
        <Pressable className="flex-1" onPress={() => hideMessageActions()}>
          {messageActionPosition ? (
            <Animated.View
              className="absolute h-12 w-12 items-center justify-center rounded-full bg-white shadow-md"
              style={[
                messageActionStyle,
                {
                  elevation: 10000,
                  left: messageActionPosition.left,
                  top: messageActionPosition.top,
                  zIndex: 10000,
                },
              ]}
            >
              <Pressable
                accessibilityLabel="Excluir mensagem"
                className="h-10 w-10 items-center justify-center rounded-full active:scale-[0.96]"
                hitSlop={8}
                onPress={(event) => {
                  event.stopPropagation();

                  if (selectedMessage) {
                    confirmDeleteMessage(selectedMessage);
                  }
                }}
              >
                <Feather color="#DC2626" name="trash-2" size={18} />
              </Pressable>
            </Animated.View>
          ) : null}
        </Pressable>
      </Modal>

      <Modal
        animationType="fade"
        transparent
        visible={Boolean(selectedImageUri)}
        onRequestClose={() => setSelectedImageUri(null)}
      >
        <View className="flex-1 bg-black">
          <View className="absolute right-4 top-10 z-10">
            <Pressable
              accessibilityLabel="Fechar foto"
              className="h-11 w-11 items-center justify-center rounded-full bg-white/15"
              hitSlop={8}
              onPress={() => setSelectedImageUri(null)}
            >
              <Feather color="#FFFFFF" name="x" size={24} />
            </Pressable>
          </View>

          {selectedImageUri ? (
            <Image
              className="h-full w-full"
              resizeMode="contain"
              source={{ uri: selectedImageUri }}
            />
          ) : null}
        </View>
      </Modal>

      <Modal
        animationType="slide"
        transparent
        visible={isCampaignPickerOpen}
        onRequestClose={() => setIsCampaignPickerOpen(false)}
      >
        <View className="flex-1 justify-end bg-black/30">
          <View className="max-h-[78%] rounded-t-[16px] bg-white px-5 pb-5 pt-4">
            <View className="mb-4 flex-row items-center justify-between">
              <Text className="text-[20px] font-extrabold text-[#20242B]">
                Enviar campanha
              </Text>
              <Pressable
                accessibilityLabel="Fechar"
                className="h-10 w-10 items-center justify-center rounded-full bg-[#F7F9FB]"
                onPress={() => setIsCampaignPickerOpen(false)}
              >
                <Feather color="#3F4752" name="x" size={20} />
              </Pressable>
            </View>

            <FlatList
              data={campaigns}
              keyExtractor={(item) => item.id}
              ListEmptyComponent={
                <View className="items-center px-6 py-10">
                  <Feather color="#8A929A" name="send" size={32} />
                  <Text className="mt-3 text-center text-[15px] font-extrabold text-[#20242B]">
                    {isLoadingCampaigns
                      ? "Carregando campanhas..."
                      : "Nenhuma campanha criada"}
                  </Text>
                </View>
              }
              renderItem={({ item }) => (
                <Pressable
                  className="mb-3 overflow-hidden rounded-[8px] bg-[#F8FAFC] active:scale-[0.99]"
                  onPress={() => sendCampaign(item)}
                >
                  <View className="h-20 justify-end overflow-hidden bg-[#FF5A00]">
                    {item.imageUrl ? (
                      <>
                        <Image
                          resizeMode="cover"
                          source={{ uri: item.imageUrl }}
                          style={StyleSheet.absoluteFillObject}
                        />
                        <View
                          className="bg-black/25"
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
                  <View className="px-4 py-3">
                    <Text
                      className="text-[16px] font-extrabold text-[#20242B]"
                      numberOfLines={1}
                    >
                      {item.title}
                    </Text>
                    <Text
                      className="mt-1 text-[13px] font-medium text-[#69727C]"
                      numberOfLines={1}
                    >
                      {item.description}
                    </Text>
                    <Text
                      className="mt-2 text-[11px] font-semibold text-[#20242B]"
                      numberOfLines={1}
                    >
                      Criada por {item.sender.name}
                    </Text>
                    {item.url ? (
                      <Text
                        className="mt-2 text-[11px] font-bold text-[#F97300]"
                        numberOfLines={1}
                      >
                        {item.url}
                      </Text>
                    ) : null}
                  </View>
                </Pressable>
              )}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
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
