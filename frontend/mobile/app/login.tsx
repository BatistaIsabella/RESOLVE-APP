import React from 'react';
import {
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { PressableButton } from '@/components/ui/PressableButton';
import { useLoginViewModel } from '@/viewmodels/useLoginViewModel';

export default function LoginScreen() {
  const vm = useLoginViewModel();

  return (
    <View className="flex-1 bg-primary-dark">
      <StatusBar style="light" />

      <ImageBackground
        source={require('../assets/images/cidade.png')}
        className="h-full w-full flex-1"
        resizeMode="cover"
      >
        <LinearGradient
          colors={[
            'rgba(101, 35, 220, 0.78)',
            'rgba(137, 35, 220, 0.72)',
            'rgba(255, 75, 92, 0.70)',
          ]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />

        <Pressable className="absolute left-6 top-[60px] z-10" onPress={vm.goBack}>
          <Text className="text-base font-semibold text-white">Voltar</Text>
        </Pressable>

        <ScrollView
          contentContainerClassName="flex-grow justify-center px-6 py-[100px]"
          keyboardShouldPersistTaps="handled"
        >
          <View className="gap-5 rounded-3xl bg-white px-6 py-8 shadow-2xl">
            <Text className="text-center text-[26px] font-extrabold text-ink">Smart City</Text>

            <View className="gap-3">
              <PressableButton style={estilos.sso} disabled>
                <Text className="text-[15px] font-semibold text-white">
                  Entrar com Certificado Digital
                </Text>
              </PressableButton>

              <PressableButton style={estilos.sso} disabled>
                <Text className="text-[15px] font-semibold text-white">Entrar com gov.br</Text>
              </PressableButton>
            </View>

            <Text className="text-center text-[13px] text-gray-500">
              Faça login em sua conta. Ou{' '}
              <Text className="font-bold text-primary-dark" onPress={vm.goToCadastro}>
                Cadastrar-se
              </Text>
            </Text>

            {vm.erro ? (
              <Text className="text-center text-[13px] text-red-600">{vm.erro}</Text>
            ) : null}

            <View className="gap-1.5">
              <Text className="text-[13px] font-semibold text-gray-700">Email</Text>
              <TextInput
                className="h-12 rounded-[10px] border-[1.5px] border-lilac bg-white px-3.5 text-[15px] text-gray-800"
                placeholder="seu@email.com"
                placeholderTextColor="#9B8AC4"
                autoCapitalize="none"
                keyboardType="email-address"
                value={vm.email}
                onChangeText={vm.setEmail}
              />
            </View>

            <View className="gap-1.5">
              <Text className="text-[13px] font-semibold text-gray-700">Senha</Text>
              <TextInput
                className="h-12 rounded-[10px] border-[1.5px] border-lilac bg-white px-3.5 text-[15px] text-gray-800"
                placeholder="••••••••"
                placeholderTextColor="#9B8AC4"
                secureTextEntry
                value={vm.senha}
                onChangeText={vm.setSenha}
              />
            </View>

            <Pressable
              className="flex-row items-center gap-2.5"
              onPress={vm.toggleManterConectado}
            >
              <View
                className={`h-5 w-5 items-center justify-center rounded border-[1.5px] ${
                  vm.manterConectado
                    ? 'border-primary-dark bg-primary-dark'
                    : 'border-violet-muted'
                }`}
              >
                {vm.manterConectado && (
                  <Text className="text-[13px] font-bold text-white">✓</Text>
                )}
              </View>
              <Text className="text-[13px] text-gray-700">Mantenha-me conectado</Text>
            </Pressable>

            <Text className="text-center text-[13px] text-gray-500">
              <Text className="font-bold text-primary-dark" onPress={vm.goToEsqueciSenha}>
                Esqueci minha senha
              </Text>
            </Text>

            <PressableButton
              style={[estilos.entrar, vm.isLoading && estilos.entrarInativo]}
              onPress={vm.handleLogin}
              disabled={vm.isLoading}
            >
              <Text className="text-base font-bold text-white">
                {vm.isLoading ? 'ENTRANDO...' : 'ENTRAR'}
              </Text>
            </PressableButton>
          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
}

// Fundo dos botões em estilo fixo: o NativeWind perde a cor do Pressable com className + `active:`.
const estilos = StyleSheet.create({
  sso: {
    height: 50,
    borderRadius: 10,
    backgroundColor: '#3D2683',
    alignItems: 'center',
    justifyContent: 'center',
  },
  entrar: {
    height: 54,
    borderRadius: 30,
    backgroundColor: '#8628FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  entrarInativo: { opacity: 0.6 },
});
