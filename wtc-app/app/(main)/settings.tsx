import { Feather } from "@expo/vector-icons";
import { updateProfile } from "@/lib/api";
import {
  clearCurrentSession,
  getCurrentToken,
  getCurrentUser,
  setCurrentUser,
} from "@/lib/session";
import { router } from "expo-router";
import { useState } from "react";
import {
  Alert,
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type FeatherIconName = keyof typeof Feather.glyphMap;

function ToggleControl({
  isActive,
  onPress,
}: {
  isActive: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: isActive }}
      className={`h-7 w-12 justify-center rounded-full p-1 ${
        isActive ? "bg-[#F97300]" : "bg-[#E3E7EB]"
      }`}
      hitSlop={8}
      onPress={onPress}
    >
      <View
        className={`h-5 w-5 rounded-full bg-white ${
          isActive ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </Pressable>
  );
}

function SettingsRow({
  icon,
  label,
  subtitle,
  right,
  onPress,
}: {
  icon: FeatherIconName;
  label: string;
  subtitle?: string;
  right?: React.ReactNode;
  onPress?: () => void;
}) {
  return (
    <Pressable
      className="mb-3 min-h-[64px] flex-row items-center rounded-md bg-[#F8FAFC] px-4 py-3 active:scale-[0.99]"
      disabled={!onPress}
      onPress={onPress}
    >
      <View className="h-10 w-10 items-center justify-center rounded-full bg-[#E5ECF3]">
        <Feather color="#3F4752" name={icon} size={18} />
      </View>

      <View className="ml-3 flex-1">
        <Text className="text-[15px] font-extrabold text-[#20242B]">
          {label}
        </Text>
        {subtitle ? (
          <Text
            className="mt-1 text-[12px] font-medium text-[#69727C]"
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {right ?? <Feather color="#8A929A" name="chevron-right" size={19} />}
    </Pressable>
  );
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "WU";
  }

  return parts
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function formatAccountType(role: string) {
  return role === "operador" ? "Operador" : "Cliente";
}

export default function SettingsScreen() {
  const currentUser = getCurrentUser();
  const [userName, setUserName] = useState(
    currentUser?.name || "WTC Usuario",
  );
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [isEditingPassword, setIsEditingPassword] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  const userEmail = currentUser?.email || "E-mail nao informado";
  const userPhone = currentUser?.phone || "Celular nao informado";
  const accountType = currentUser
    ? formatAccountType(currentUser.role)
    : "Conta nao identificada";

  async function handleProfilePress() {
    if (!isEditingProfile) {
      setIsEditingProfile(true);
      return;
    }

    const nextName = userName.trim();

    if (!nextName) {
      Alert.alert("Nome obrigatorio", "Informe o nome do usuario.");
      return;
    }

    setIsSavingProfile(true);

    try {
      const updatedUser = await updateProfile(
        { name: nextName },
        getCurrentToken(),
      );

      setCurrentUser(updatedUser);
      setUserName(updatedUser.name);
      setIsEditingProfile(false);
    } catch (error) {
      Alert.alert(
        "Nao foi possivel salvar",
        error instanceof Error
          ? error.message
          : "Tente novamente em alguns instantes.",
      );
    } finally {
      setIsSavingProfile(false);
    }
  }

  const confirmLogout = () => {
    Alert.alert("Sair da conta", "Tem certeza que deseja encerrar a sessao?", [
      { style: "cancel", text: "Cancelar" },
      {
        onPress: () => {
          clearCurrentSession();
          router.replace("/login");
        },
        style: "destructive",
        text: "Sair",
      },
    ]);
  };

  return (
    <View className="flex-1 px-5 pb-3 pt-4">
      <View className="mb-5 flex-row items-center justify-between">
        <Text className="mt-1 text-[34px] font-extrabold leading-[40px] text-[#20242B]">
          Configuracoes
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingBottom: 14 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="mb-5 items-center rounded-md bg-[#F8FAFC] px-4 py-6">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-[#E5ECF3]">
            <Text className="text-[28px] font-medium text-[#2F5F8F]">
              {getInitials(userName)}
            </Text>
          </View>

          <View className="mt-4 w-full items-center">
            {isEditingProfile ? (
              <TextInput
                autoCapitalize="words"
                editable={!isSavingProfile}
                onChangeText={setUserName}
                onSubmitEditing={handleProfilePress}
                placeholder="Nome do usuario"
                placeholderTextColor="#7F8790"
                returnKeyType="done"
                style={styles.profileNameInput}
                value={userName}
              />
            ) : (
              <Text
                className="text-lg font-extrabold text-[#20242B]"
                numberOfLines={1}
              >
                {userName}
              </Text>
            )}

            <Text className="mt-2 text-[13px] font-medium text-[#69727C]">
              {userEmail}
            </Text>
            <Text className="mt-2 text-center text-[12px] font-medium text-[#8A929A]">
              {accountType} - {userPhone}
            </Text>
          </View>

          <Pressable
            className="mt-5 h-12 flex-row items-center justify-center rounded-full bg-[#F97300] px-6 active:scale-[0.99]"
            disabled={isSavingProfile}
            onPress={handleProfilePress}
          >
            {isSavingProfile ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Feather
                  color="#FFFFFF"
                  name={isEditingProfile ? "check" : "edit-2"}
                  size={18}
                />
                <Text className="ml-2 text-[15px] font-extrabold text-white">
                  {isEditingProfile ? "Salvar perfil" : "Editar perfil"}
                </Text>
              </>
            )}
          </Pressable>
        </View>

        <SettingsRow
          icon={isDarkTheme ? "moon" : "sun"}
          label="Aparencia"
          subtitle={isDarkTheme ? "Tema escuro ativado" : "Tema claro ativado"}
          right={
            <ToggleControl
              isActive={isDarkTheme}
              onPress={() => setIsDarkTheme((current) => !current)}
            />
          }
        />

        <SettingsRow
          icon={notificationsEnabled ? "bell" : "bell-off"}
          label="Notificacoes"
          subtitle={
            notificationsEnabled
              ? "Notificacoes ativadas"
              : "Notificacoes desativadas"
          }
          right={
            <ToggleControl
              isActive={notificationsEnabled}
              onPress={() => setNotificationsEnabled((current) => !current)}
            />
          }
        />
        <SettingsRow
          icon="lock"
          label="Alterar senha"
          subtitle={isEditingPassword ? "Digite a nova senha" : "********"}
          onPress={() => setIsEditingPassword((current) => !current)}
        />
        <SettingsRow
          icon="log-out"
          label="Sair"
          subtitle="Encerrar sessao"
          onPress={confirmLogout}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  profileNameInput: {
    backgroundColor: "#FFFFFF",
    borderColor: "#D9DFE5",
    borderRadius: 6,
    borderWidth: 1,
    color: "#20242B",
    fontSize: 18,
    fontWeight: "800",
    height: 44,
    paddingHorizontal: 12,
    textAlign: "center",
    width: "100%",
  },
});
