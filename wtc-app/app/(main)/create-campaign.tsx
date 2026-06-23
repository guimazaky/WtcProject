import { Feather } from "@expo/vector-icons";
import { createCampaign } from "@/lib/api";
import { getCurrentToken } from "@/lib/session";
import * as ImagePicker from "expo-image-picker";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

export default function CreateCampaignScreen() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [bannerUri, setBannerUri] = useState("");
  const [url, setUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  function validateCampaign() {
    if (!title.trim()) {
      return "Informe o titulo da campanha.";
    }

    if (!description.trim()) {
      return "Informe a descricao da campanha.";
    }

    if (!url.trim()) {
      return "Informe a URL da campanha.";
    }

    return "";
  }

  async function pickBannerImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      setErrorMessage("Permita acesso as fotos para selecionar o banner.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [16, 9],
      mediaTypes: ["images"],
      quality: 0.85,
    });

    if (!result.canceled) {
      setBannerUri(result.assets[0]?.uri ?? "");
      setErrorMessage("");
    }
  }

  function handlePreviewCampaign() {
    const validationError = validateCampaign();
    setErrorMessage(validationError);

    if (validationError) {
      return;
    }

    setShowPreview(true);
  }

  async function handleCreateCampaign() {
    const validationError = validateCampaign();
    setErrorMessage(validationError);

    if (validationError) {
      return;
    }

    setIsSaving(true);

    try {
      await createCampaign(
        {
          category: "Campanha",
          description: description.trim(),
          details: "Criada pelo operador",
          imageUrl: bannerUri || undefined,
          title: title.trim(),
          url: url.trim(),
        },
        getCurrentToken(),
      );

      router.replace("/campaigns");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Nao foi possivel criar a campanha.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View className="flex-1 bg-white px-5 pb-3 pt-4">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 14 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="min-h-full">
          <View className="flex-1 bg-white pb-4">
            <View className="mb-5">
              <View className="flex-row items-center justify-between">
                <View className="h-10 w-10" />
                <Text className="text-[22px] font-extrabold text-[#20242B]">
                  Nova campanha
                </Text>
                <View className="h-10 w-10" />
              </View>
            </View>

            <View className="mb-4">
              <Text className="mb-2 text-[13px] font-bold text-[#69727C]">
                Titulo da campanha
              </Text>
              <View className="h-11 flex-row items-center rounded-md bg-[#F3F5F7] px-3">
                <Feather color="#68727D" name="type" size={17} />
                <TextInput
                  className="ml-3 flex-1 p-0 text-[14px] font-bold text-[#20242B]"
                  onChangeText={setTitle}
                  placeholder="Ex: Campanha Especial WTC"
                  placeholderTextColor="#8A929A"
                  value={title}
                />
              </View>
            </View>

            <View className="mb-5">
              <Text className="mb-2 text-[13px] font-bold text-[#69727C]">
                Descricao
              </Text>
              <View className="min-h-[92px] rounded-md bg-[#F3F5F7] px-3 py-3">
                <TextInput
                  className="min-h-[66px] p-0 text-[14px] font-medium leading-5 text-[#20242B]"
                  multiline
                  onChangeText={setDescription}
                  placeholder="Descricao da campanha"
                  placeholderTextColor="#8A929A"
                  textAlignVertical="top"
                  value={description}
                />
              </View>
            </View>

            <View className="mb-4">
              <Text className="mb-2 text-[13px] font-bold text-[#69727C]">
                Banner
              </Text>
              <Pressable
                className="h-11 flex-row items-center rounded-md bg-[#F3F5F7] px-3 active:scale-[0.99]"
                onPress={pickBannerImage}
              >
                <Feather color="#68727D" name="image" size={17} />
                <Text className="ml-3 flex-1 text-[14px] font-bold text-[#20242B]">
                  {bannerUri ? "Alterar foto do banner" : "Selecionar foto"}
                </Text>
                <Feather color="#68727D" name="upload" size={17} />
              </Pressable>
              {bannerUri ? (
                <View className="mt-3 h-28 overflow-hidden rounded-md bg-[#F3F5F7]">
                  <Image
                    className="h-full w-full"
                    resizeMode="cover"
                    source={{ uri: bannerUri }}
                  />
                </View>
              ) : null}
            </View>

            <View className="mb-5">
              <Text className="mb-2 text-[13px] font-bold text-[#69727C]">
                URL
              </Text>
              <View className="h-11 flex-row items-center rounded-md bg-[#F3F5F7] px-3">
                <Feather color="#68727D" name="link" size={17} />
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="ml-3 flex-1 p-0 text-[14px] font-bold text-[#20242B]"
                  keyboardType="url"
                  onChangeText={setUrl}
                  placeholder="https://..."
                  placeholderTextColor="#8A929A"
                  value={url}
                />
              </View>
            </View>

            {errorMessage ? (
              <Text className="mb-3 text-[13px] font-semibold text-red-600">
                {errorMessage}
              </Text>
            ) : null}

            {showPreview ? (
              <View className="mb-4">
                <Text className="mb-2 text-[13px] font-bold text-[#69727C]">
                  Previsualizacao
                </Text>
                <View className="overflow-hidden rounded-[8px] bg-[#F8FAFC]">
                  <View className="h-24 justify-end overflow-hidden bg-[#FF5A00]">
                    {bannerUri ? (
                      <>
                        <Image
                          resizeMode="cover"
                          source={{ uri: bannerUri }}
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
                          {title}
                        </Text>
                        <Text
                          className="mt-1 text-[13px] font-medium leading-[18px] text-[#69727C]"
                          numberOfLines={1}
                        >
                          {description}
                        </Text>
                      </View>

                      <View
                        className="min-w-[68px] items-center rounded-full px-3 py-1"
                        style={styles.draftBadge}
                      >
                        <Text
                          className="text-[11px] font-extrabold"
                          style={styles.draftBadgeText}
                        >
                          Rascunho
                        </Text>
                      </View>
                    </View>

                    <Text
                      className="mt-4 text-[11px] font-semibold text-[#20242B]"
                      numberOfLines={1}
                    >
                      {url}
                    </Text>
                  </View>
                </View>
              </View>
            ) : null}

            <Pressable
              className="mb-3 h-12 flex-row items-center justify-center rounded-full bg-[#FFF1E8] active:scale-[0.99]"
              onPress={handlePreviewCampaign}
            >
              <Feather color="#F97300" name="eye" size={18} />
              <Text className="ml-2 text-[15px] font-extrabold text-[#F97300]">
                Previsualizar campanha
              </Text>
            </Pressable>

            <View className="flex-row gap-3">
              <Pressable
                className="h-12 flex-1 items-center justify-center rounded-full bg-[#F7F9FB] active:scale-[0.99]"
                onPress={() => router.back()}
              >
                <Text className="text-[15px] font-extrabold text-[#20242B]">
                  Cancelar
                </Text>
              </Pressable>

              <Pressable
                className="h-12 flex-1 items-center justify-center rounded-full bg-[#F97300] active:scale-[0.99]"
                disabled={isSaving}
                onPress={handleCreateCampaign}
              >
                {isSaving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-[15px] font-extrabold text-white">
                    Criar
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  draftBadge: {
    backgroundColor: "#F0F2F4",
  },
  draftBadgeText: {
    color: "#4B5563",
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
