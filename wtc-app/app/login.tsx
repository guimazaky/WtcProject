import { Feather } from "@expo/vector-icons";
import { login } from "@/lib/api";
import { setCurrentSession } from "@/lib/session";
import { router } from "expo-router";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function LoginScreen() {
  const passwordInputRef = useRef<TextInput>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  async function handleSignIn() {
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Informe e-mail e senha para entrar.");
      return;
    }

    setIsAuthenticating(true);

    try {
      const auth = await login({
        email: email.trim(),
        password,
      });

      setCurrentSession(auth);
      router.replace("/messages");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Nao foi possivel entrar.",
      );
    } finally {
      setIsAuthenticating(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white" style={{ flex: 1 }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        className="flex-1"
        style={{ flex: 1 }}
      >
        <View className="min-h-full flex-1 items-center justify-center bg-white px-6">
          <View className="w-full max-w-[370px] items-center">
            <Image
              source={require("@/assets/images/image.png")}
              resizeMode="contain"
              className="mb-8 h-[72px] w-[294px]"
            />

            <View className="mb-6 items-center">
              <Text className="text-[28px] font-extrabold leading-[34px] text-[#151515]">
                Bem-vindo
              </Text>
              <Text className="mt-2 text-[15px] font-normal text-[#514C47]">
                Acesse sua conta para continuar
              </Text>
            </View>

            <View className="w-full items-center">
              <View className="mb-3 h-12 w-full flex-row items-center rounded-full bg-[#F2F0ED] px-[18px]">
                <Feather color="#625D58" name="mail" size={17} />
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="ml-3 flex-1 p-0 text-sm font-normal text-[#151515]"
                  editable={!isAuthenticating}
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  onSubmitEditing={() => passwordInputRef.current?.focus()}
                  placeholder="seu@email.com"
                  placeholderTextColor="#8A8580"
                  returnKeyType="next"
                  textContentType="emailAddress"
                  value={email}
                />
              </View>

              <View className="mb-3 h-12 w-full flex-row items-center rounded-full bg-[#F2F0ED] px-[18px]">
                <Feather color="#625D58" name="lock" size={17} />
                <TextInput
                  className="ml-3 flex-1 p-0 text-sm font-normal text-[#151515]"
                  editable={!isAuthenticating}
                  onChangeText={setPassword}
                  placeholder="Senha"
                  placeholderTextColor="#8A8580"
                  ref={passwordInputRef}
                  returnKeyType="done"
                  secureTextEntry={!isPasswordVisible}
                  textContentType="password"
                  value={password}
                />
                <Pressable
                  accessibilityLabel={
                    isPasswordVisible ? "Ocultar senha" : "Mostrar senha"
                  }
                  className="ml-2.5 items-center justify-center"
                  hitSlop={10}
                  onPress={() => setIsPasswordVisible((visible) => !visible)}
                >
                  <Feather
                    color="#625D58"
                    name={isPasswordVisible ? "eye-off" : "eye"}
                    size={18}
                  />
                </Pressable>
              </View>

              {errorMessage ? (
                <Text
                  accessibilityLiveRegion="polite"
                  className="mb-3.5 mt-0.5 self-stretch text-center text-[13px] font-semibold text-red-600"
                >
                  {errorMessage}
                </Text>
              ) : null}

              <Pressable
                className={`mt-2 h-12 w-full items-center justify-center rounded-full bg-[#F97300] ${
                  isAuthenticating ? "opacity-80" : "active:scale-[0.98]"
                }`}
                disabled={isAuthenticating}
                onPress={handleSignIn}
              >
                {isAuthenticating ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-[15px] font-extrabold text-white">
                    Entrar
                  </Text>
                )}
              </Pressable>

              <Pressable
                className="mt-5 min-h-10 items-center justify-center px-4"
                hitSlop={8}
                onPress={() => router.push("/register")}
              >
                <Text className="text-sm font-medium text-[#514C47]">
                  Criar uma conta
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
