import { Feather } from "@expo/vector-icons";
import {
  createCampaign,
  generateCampaignDraft,
  type CreateCampaignPayload,
} from "@/lib/api";
import { getCurrentToken } from "@/lib/session";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type ChatMessage = {
  id: string;
  author: "ai" | "operator";
  text: string;
};

const initialMessages: ChatMessage[] = [
  {
    id: "1",
    author: "ai",
    text: "Descreva a campanha que deseja criar e eu monto um rascunho pronto para salvar.",
  },
];

export default function BannerAiScreen() {
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [draft, setDraft] = useState<CreateCampaignPayload | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  async function pickDraftImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permissao necessaria", "Autorize o acesso as imagens.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [16, 9],
      mediaTypes: ["images"],
      quality: 0.85,
    });

    if (!result.canceled) {
      setDraft((currentDraft) =>
        currentDraft
          ? {
              ...currentDraft,
              imageUrl: result.assets[0]?.uri ?? "",
            }
          : currentDraft,
      );
    }
  }

  function updateDraftField(field: keyof CreateCampaignPayload, value: string) {
    setDraft((currentDraft) =>
      currentDraft
        ? {
            ...currentDraft,
            [field]: value,
          }
        : currentDraft,
    );
  }

  async function sendPrompt() {
    const cleanPrompt = prompt.trim();

    if (!cleanPrompt || isGenerating) {
      return;
    }

    const operatorMessage: ChatMessage = {
      author: "operator",
      id: String(Date.now()),
      text: cleanPrompt,
    };

    setMessages((currentMessages) => [...currentMessages, operatorMessage]);
    setPrompt("");
    setIsGenerating(true);

    try {
      const generatedDraft = await generateCampaignDraft(
        { prompt: cleanPrompt },
        getCurrentToken(),
      );

      setDraft(generatedDraft);
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          author: "ai",
          id: String(Date.now() + 1),
          text: `Rascunho criado: ${generatedDraft.title}. Revise e salve para adicionar em campanhas.`,
        },
      ]);
    } catch (error) {
      Alert.alert(
        "Nao foi possivel gerar",
        error instanceof Error
          ? error.message
          : "Tente novamente em alguns instantes.",
      );
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          author: "ai",
          id: String(Date.now() + 1),
          text: "Nao consegui gerar a campanha agora. Ajuste o pedido ou tente novamente.",
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  }

  async function saveDraft() {
    if (!draft || isSaving) {
      return;
    }

    setIsSaving(true);

    try {
      await createCampaign(draft, getCurrentToken());
      setDraft(null);
      router.push("/campaigns");
    } catch (error) {
      Alert.alert(
        "Nao foi possivel salvar",
        error instanceof Error
          ? error.message
          : "Tente novamente em alguns instantes.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      className="flex-1 px-5 pb-3 pt-4"
    >
      <View className="mb-5 flex-row items-center justify-between">
        <Text className="mt-1 text-[34px] font-extrabold leading-[40px] text-[#20242B]">
          WTC Agent
        </Text>
      </View>

      <View className="flex-1 rounded-[8px] bg-white px-4 py-5">
        <View className="min-h-[260px] items-center justify-center">
          <View className="h-28 w-28 items-center justify-center">
            <View style={styles.aiGlowOuter} />
            <View style={styles.aiGlowPink} />
            <View style={styles.aiGlowOrange} />
          </View>

          <Text className="mt-5 max-w-[280px] text-center text-[15px] font-semibold leading-6 text-[#20242B]">
            Gere rascunhos de campanhas para revisar e salvar.
          </Text>
        </View>

        <FlatList
          className="mt-4 flex-1"
          contentContainerStyle={{ paddingBottom: 10 }}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => {
            const isOperator = item.author === "operator";

            return (
              <View
                className={`mb-3 max-w-[86%] rounded-[8px] px-4 py-3 ${
                  isOperator
                    ? "self-end bg-[#F97300]"
                    : "self-start bg-[#F3F5F7]"
                }`}
              >
                <Text
                  className={`text-[13px] font-semibold leading-5 ${
                    isOperator ? "text-white" : "text-[#20242B]"
                  }`}
                >
                  {item.text}
                </Text>
              </View>
            );
          }}
          showsVerticalScrollIndicator={false}
        />

        <View className="mt-2 rounded-[8px] bg-[#F8FAFC] px-3 py-3">
          <TextInput
            className="min-h-[42px] p-0 text-[14px] font-semibold leading-5 text-[#20242B]"
            multiline
            onChangeText={setPrompt}
            placeholder="Ex: banner para promocao de salas comerciais..."
            placeholderTextColor="#8A929A"
            textAlignVertical="top"
            value={prompt}
          />

          <View className="mt-3 flex-row items-center">
            <Pressable
              accessibilityLabel="Adicionar contexto"
              className="h-9 w-9 items-center justify-center rounded-full bg-[#E5ECF3]"
              hitSlop={8}
            >
              <Feather color="#3F4752" name="plus" size={18} />
            </Pressable>

            <View className="ml-3 flex-1 flex-row items-center">
              <Feather color="#8A929A" name="image" size={16} />
              <Text className="ml-2 text-[13px] font-semibold text-[#8A929A]">
                Rascunho de campanha
              </Text>
            </View>

            <Pressable
              accessibilityLabel="Enviar mensagem"
              className={`h-9 w-9 items-center justify-center rounded-full active:scale-[0.98] ${
                isGenerating ? "bg-[#F9B26D]" : "bg-[#F97300]"
              }`}
              hitSlop={8}
              onPress={sendPrompt}
            >
              {isGenerating ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Feather color="#FFFFFF" name="arrow-up" size={19} />
              )}
            </Pressable>
          </View>
        </View>
      </View>

      <Modal
        animationType="fade"
        onRequestClose={() => setDraft(null)}
        transparent
        visible={draft !== null}
      >
        <View className="flex-1 items-center justify-center bg-black/40 px-5">
          <View className="max-h-[82%] w-full rounded-[8px] bg-white p-5">
            <View className="mb-4 flex-row items-start justify-between">
              <View className="mr-4 flex-1">
                <Text className="text-[19px] font-extrabold text-[#20242B]">
                  Aprovar campanha
                </Text>
                <Text className="mt-1 text-[13px] font-medium leading-5 text-[#69727C]">
                  Revise o rascunho antes de salvar.
                </Text>
              </View>

              <Pressable
                accessibilityLabel="Fechar"
                className="h-9 w-9 items-center justify-center rounded-full bg-[#F3F5F7]"
                hitSlop={8}
                onPress={() => setDraft(null)}
              >
                <Feather color="#3F4752" name="x" size={18} />
              </Pressable>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <View className="mb-3 overflow-hidden rounded-[8px] bg-[#F8FAFC]">
                <View className="h-32 justify-end overflow-hidden bg-[#FF5A00]">
                  {draft?.imageUrl ? (
                    <>
                      <Image
                        resizeMode="cover"
                        source={{ uri: draft.imageUrl }}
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

                <Pressable
                  className="flex-row items-center justify-center px-4 py-3 active:scale-[0.99]"
                  disabled={isSaving}
                  onPress={pickDraftImage}
                >
                  <Feather color="#F97300" name="image" size={17} />
                  <Text className="ml-2 text-[13px] font-extrabold text-[#F97300]">
                    {draft?.imageUrl ? "Alterar imagem" : "Adicionar imagem"}
                  </Text>
                </Pressable>
              </View>

              <DraftInput
                label="Titulo"
                onChangeText={(value) => updateDraftField("title", value)}
                value={draft?.title ?? ""}
              />
              <DraftInput
                label="Descricao"
                multiline
                onChangeText={(value) =>
                  updateDraftField("description", value)
                }
                value={draft?.description ?? ""}
              />
              <DraftInput
                autoCapitalize="none"
                keyboardType="url"
                label="URL"
                onChangeText={(value) => updateDraftField("url", value)}
                placeholder="https://..."
                value={draft?.url ?? ""}
              />
            </ScrollView>

            <View className="mt-5 flex-row">
              <Pressable
                className="mr-3 flex-1 items-center rounded-[8px] border border-[#D5DBE1] px-4 py-3 active:scale-[0.99]"
                disabled={isSaving}
                onPress={() => setDraft(null)}
              >
                <Text className="text-[14px] font-extrabold text-[#3F4752]">
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                className={`flex-1 items-center rounded-[8px] px-4 py-3 active:scale-[0.99] ${
                  isSaving ? "bg-[#F9B26D]" : "bg-[#F97300]"
                }`}
                disabled={isSaving}
                onPress={saveDraft}
              >
                {isSaving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-[14px] font-extrabold text-white">
                    Salvar
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

function DraftInput({
  autoCapitalize,
  keyboardType,
  label,
  multiline,
  onChangeText,
  placeholder,
  value,
}: {
  autoCapitalize?: "none";
  keyboardType?: "default" | "url";
  label: string;
  multiline?: boolean;
  onChangeText: (value: string) => void;
  placeholder?: string;
  value: string;
}) {
  return (
    <View className="mb-3 rounded-[8px] bg-[#F8FAFC] px-3 py-3">
      <Text className="text-[11px] font-extrabold uppercase text-[#8A929A]">
        {label}
      </Text>
      <TextInput
        autoCapitalize={autoCapitalize}
        className={`mt-1 p-0 text-[14px] font-semibold leading-5 text-[#20242B] ${
          multiline ? "min-h-[70px]" : ""
        }`}
        keyboardType={keyboardType}
        multiline={multiline}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#8A929A"
        textAlignVertical={multiline ? "top" : "center"}
        value={value}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  aiGlowOrange: {
    backgroundColor: "#F97300",
    borderRadius: 60,
    height: 62,
    opacity: 0.9,
    position: "absolute",
    right: 22,
    top: 36,
    width: 62,
  },
  aiGlowOuter: {
    backgroundColor: "#FFE9D8",
    borderRadius: 70,
    height: 88,
    opacity: 0.9,
    position: "absolute",
    width: 88,
  },
  aiGlowPink: {
    backgroundColor: "#F40045",
    borderRadius: 54,
    bottom: 22,
    height: 58,
    left: 22,
    opacity: 0.75,
    position: "absolute",
    width: 58,
  },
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
