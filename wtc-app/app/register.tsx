import { Feather } from "@expo/vector-icons";
import { register } from "@/lib/api";
import { setCurrentSession } from "@/lib/session";
import { Link, router } from "expo-router";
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

export default function RegisterScreen() {
  const emailInputRef = useRef<TextInput>(null);
  const passwordInputRef = useRef<TextInput>(null);
  const confirmPasswordInputRef = useRef<TextInput>(null);
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleCreateAccount() {
    setErrorMessage("");

    if (!phone.trim() || !email.trim() || !password || !confirmPassword) {
      setErrorMessage("Preencha todos os campos para continuar.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage("As senhas nao conferem.");
      return;
    }

    setIsSubmitting(true);

    try {
      const auth = await register({
        phone: phone.trim(),
        email: email.trim(),
        password,
        confirmPassword,
      });

      setCurrentSession(auth);
      router.replace("/messages");
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Nao foi possivel criar sua conta.",
      );
    } finally {
      setIsSubmitting(false);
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
              className="mb-7 h-[72px] w-[294px]"
            />

            <View className="mb-6 items-center">
              <Text className="text-[28px] font-extrabold leading-[34px] text-[#151515]">
                Criar conta
              </Text>
              <Text className="mt-2 text-[15px] font-normal text-[#514C47]">
                Preencha seus dados para entrar
              </Text>
            </View>

            <View className="w-full items-center">
              <View className="mb-3 h-12 w-full flex-row items-center rounded-full bg-[#F2F0ED] px-[18px]">
                <Feather color="#625D58" name="phone" size={17} />
                <TextInput
                  className="ml-3 flex-1 p-0 text-sm font-normal text-[#151515]"
                  editable={!isSubmitting}
                  keyboardType="phone-pad"
                  onChangeText={setPhone}
                  onSubmitEditing={() => emailInputRef.current?.focus()}
                  placeholder="Numero de celular"
                  placeholderTextColor="#8A8580"
                  returnKeyType="next"
                  textContentType="telephoneNumber"
                  value={phone}
                />
              </View>

              <View className="mb-3 h-12 w-full flex-row items-center rounded-full bg-[#F2F0ED] px-[18px]">
                <Feather color="#625D58" name="mail" size={17} />
                <TextInput
                  autoCapitalize="none"
                  autoCorrect={false}
                  className="ml-3 flex-1 p-0 text-sm font-normal text-[#151515]"
                  editable={!isSubmitting}
                  keyboardType="email-address"
                  onChangeText={setEmail}
                  onSubmitEditing={() => passwordInputRef.current?.focus()}
                  placeholder="E-mail"
                  placeholderTextColor="#8A8580"
                  ref={emailInputRef}
                  returnKeyType="next"
                  textContentType="emailAddress"
                  value={email}
                />
              </View>

              <View className="mb-3 h-12 w-full flex-row items-center rounded-full bg-[#F2F0ED] px-[18px]">
                <Feather color="#625D58" name="lock" size={17} />
                <TextInput
                  className="ml-3 flex-1 p-0 text-sm font-normal text-[#151515]"
                  editable={!isSubmitting}
                  onChangeText={setPassword}
                  onSubmitEditing={() =>
                    confirmPasswordInputRef.current?.focus()
                  }
                  placeholder="Senha"
                  placeholderTextColor="#8A8580"
                  ref={passwordInputRef}
                  returnKeyType="next"
                  secureTextEntry={!isPasswordVisible}
                  textContentType="newPassword"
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

              <View className="mb-3 h-12 w-full flex-row items-center rounded-full bg-[#F2F0ED] px-[18px]">
                <Feather color="#625D58" name="lock" size={17} />
                <TextInput
                  className="ml-3 flex-1 p-0 text-sm font-normal text-[#151515]"
                  editable={!isSubmitting}
                  onChangeText={setConfirmPassword}
                  placeholder="Confirmar senha"
                  placeholderTextColor="#8A8580"
                  ref={confirmPasswordInputRef}
                  returnKeyType="done"
                  secureTextEntry={!isConfirmPasswordVisible}
                  textContentType="newPassword"
                  value={confirmPassword}
                />
                <Pressable
                  accessibilityLabel={
                    isConfirmPasswordVisible
                      ? "Ocultar confirmar senha"
                      : "Mostrar confirmar senha"
                  }
                  className="ml-2.5 items-center justify-center"
                  hitSlop={10}
                  onPress={() =>
                    setIsConfirmPasswordVisible((visible) => !visible)
                  }
                >
                  <Feather
                    color="#625D58"
                    name={isConfirmPasswordVisible ? "eye-off" : "eye"}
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
                  isSubmitting ? "opacity-80" : "active:scale-[0.98]"
                }`}
                disabled={isSubmitting}
                onPress={handleCreateAccount}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text className="text-[15px] font-extrabold text-white">
                    Registrar
                  </Text>
                )}
              </Pressable>

              <Link className="mt-5 py-2 text-sm font-medium text-[#514C47]" href="/login">
                Ja tenho uma conta
              </Link>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
