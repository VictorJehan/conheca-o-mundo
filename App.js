import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Image,
  FlatList,
  StatusBar,
} from "react-native";
import { initializeApp } from "firebase/app";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updatePassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";

// ─── Firebase Config ────────────────────────────────────────────────────────
const firebaseConfig = {
  apiKey: "AIzaSyCuU2ZzJmWpZob2lSRJpQris-EwG3RsCN8",
  authDomain: "conheca-o-mundo-33c25.firebaseapp.com",
  projectId: "conheca-o-mundo-33c25",
  storageBucket: "conheca-o-mundo-33c25.firebasestorage.app",
  messagingSenderId: "562432601952",
  appId: "1:562432601952:web:3e4d014b487312925eb805",
  measurementId: "G-8BMLTG1TS1",
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const FAVORITES_KEY = "@favoritos";
const PROFILE_KEY = "@perfil";

async function alterarSenha(novaSenha) {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Usuário não autenticado");
    await updatePassword(user, novaSenha);
    return { success: true, message: "Senha alterada com sucesso!" };
  } catch (error) {
    console.log(error);
    return { success: false, message: error.message };
  }
}

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#1565FF" />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={Login} />
        <Stack.Screen name="Cadastro" component={Cadastro} />
        <Stack.Screen name="TelaPrincipal" component={TelaPrincipal} />
        <Stack.Screen name="Detalhes" component={Detalhes} />
        <Stack.Screen name="Favoritos" component={Favoritos} />
        <Stack.Screen name="Perfil" component={Perfil} />
        <Stack.Screen name="AlterarFoto" component={AlterarFoto} />
        <Stack.Screen name="AlterarSenha" component={AlterarSenha} />
        <Stack.Screen name="EditarPerfil" component={EditarPerfil} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function BottomBar({ navigation, active }) {
  return (
    <View style={styles.bottomBar}>
      <TouchableOpacity
        style={styles.bottomItem}
        onPress={() => navigation.navigate("TelaPrincipal")}
      >
        <Text style={styles.bottomIcon}>🏠</Text>
        <Text
          style={[
            styles.bottomLabel,
            active === "home" && styles.bottomLabelActive,
          ]}
        >
          Início
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.bottomItem}
        onPress={() => navigation.navigate("Favoritos")}
      >
        <Text style={styles.bottomIcon}>🤍</Text>
        <Text
          style={[
            styles.bottomLabel,
            active === "favoritos" && styles.bottomLabelActive,
          ]}
        >
          Favoritos
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.bottomItem}
        onPress={() => navigation.navigate("Perfil")}
      >
        <Text style={styles.bottomIcon}>👤</Text>
        <Text
          style={[
            styles.bottomLabel,
            active === "perfil" && styles.bottomLabelActive,
          ]}
        >
          Perfil
        </Text>
      </TouchableOpacity>
    </View>
  );
}

function Login({ navigation }) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function login() {
    if (!email || !senha) {
      return setErro("Preencha todos os campos!");
    }
    setLoading(true);
    setErro("");
    try {
      await signInWithEmailAndPassword(auth, email, senha);
      navigation.replace("TelaPrincipal");
    } catch (error) {
      console.log(error);
      setErro("E-mail ou senha inválidos.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.loginContainer}>
      <ScrollView
        contentContainerStyle={styles.loginScroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Hero */}
        <View style={styles.loginHero}>
          <Text style={styles.loginGlobe}>🌍</Text>
          <Text style={styles.loginTitle}>CONHEÇA{"\n"}O MUNDO</Text>
          <Text style={styles.loginSubtitle}>Explore. Descubra. Viaje.</Text>
        </View>

        {/* Card */}
        <View style={styles.loginCard}>
          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>✉️</Text>
            <TextInput
              style={styles.inputField}
              placeholder="E-mail"
              placeholderTextColor="#aaa"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View style={styles.inputWrapper}>
            <Text style={styles.inputIcon}>🔒</Text>
            <TextInput
              style={styles.inputField}
              placeholder="Senha"
              placeholderTextColor="#aaa"
              value={senha}
              onChangeText={setSenha}
              secureTextEntry={!mostrarSenha}
              autoCapitalize="none"
            />
            <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)}>
              <Text style={styles.eyeIcon}>{mostrarSenha ? "🙈" : "👁️"}</Text>
            </TouchableOpacity>
          </View>

          {erro ? <Text style={styles.errorText}>{erro}</Text> : null}

          <TouchableOpacity
            style={[styles.primaryButton, loading && { opacity: 0.7 }]}
            onPress={login}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.primaryButtonText} onPress={login}>
                Entrar
              </Text>
            )}
          </TouchableOpacity>

          <View style={styles.loginFooter}>
            <Text style={styles.loginFooterText}>
              Ainda não tem uma conta?{" "}
            </Text>
            <TouchableOpacity onPress={() => navigation.replace("Cadastro")}>
              <Text style={styles.linkText}>Cadastre-se</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Cadastro({ navigation }) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);

  async function cadastrar() {
    if (!nome || !email || !senha || !confirmar) {
      return setErro("Preencha todos os campos!");
    }
    if (senha.length < 6) {
      return setErro("A senha deve ter pelo menos 6 caracteres.");
    }
    if (senha !== confirmar) {
      return setErro("As senhas não coincidem.");
    }
    setLoading(true);
    setErro("");
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, senha);
      await updateProfile(cred.user, { displayName: nome });
      // Salvar perfil inicial no AsyncStorage
      await AsyncStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({ nome, email, foto: null }),
      );
      Alert.alert("Sucesso", "Conta criada!");
      navigation.replace("TelaPrincipal");
    } catch (error) {
      console.log(error);
      setErro(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.cadastroContainer}>
      <ScrollView
        contentContainerStyle={styles.cadastroScroll}
        keyboardShouldPersistTaps="handled"
      >
        {/* Back */}
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>

        <Text style={styles.cadastroTitle}>Criar Conta</Text>
        <Text style={styles.cadastroSubtitle}>
          Preencha os dados para se cadastrar.
        </Text>

        {/* Nome */}
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>👤</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Nome completo"
            placeholderTextColor="#aaa"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
          />
        </View>

        {/* Email */}
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>✉️</Text>
          <TextInput
            style={styles.inputField}
            placeholder="E-mail"
            placeholderTextColor="#aaa"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
          />
        </View>

        {/* Senha */}
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>🔒</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Senha"
            placeholderTextColor="#aaa"
            value={senha}
            onChangeText={setSenha}
            secureTextEntry={!mostrarSenha}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setMostrarSenha(!mostrarSenha)}>
            <Text style={styles.eyeIcon}>{mostrarSenha ? "🙈" : "👁️"}</Text>
          </TouchableOpacity>
        </View>

        {/* Confirmar Senha */}
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>🔒</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Confirmar senha"
            placeholderTextColor="#aaa"
            value={confirmar}
            onChangeText={setConfirmar}
            secureTextEntry={!mostrarConfirmar}
            autoCapitalize="none"
          />
          <TouchableOpacity
            onPress={() => setMostrarConfirmar(!mostrarConfirmar)}
          >
            <Text style={styles.eyeIcon}>{mostrarConfirmar ? "🙈" : "👁️"}</Text>
          </TouchableOpacity>
        </View>

        {erro ? <Text style={styles.errorText}>{erro}</Text> : null}

        <TouchableOpacity
          style={[styles.primaryButton, loading && { opacity: 0.7 }]}
          onPress={cadastrar}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>Cadastrar</Text>
          )}
        </TouchableOpacity>

        <View style={styles.loginFooter}>
          <Text style={styles.loginFooterText}>Já tem conta? </Text>
          <TouchableOpacity onPress={() => navigation.replace("Login")}>
            <Text style={styles.linkText}>Faça login</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function TelaPrincipal({ navigation }) {
  const [countries, setCountries] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCountries();
  }, []);

  async function loadCountries() {
    try {
      const { data } = await axios.get(
        "https://restcountries.com/v3.1/all?fields=name,capital,flags,region,subregion,population,languages,currencies,continents,timezones",
      );
      data.sort((a, b) => a.name.common.localeCompare(b.name.common));
      setCountries(data);
    } catch (error) {
      Alert.alert("Erro", "Não foi possível carregar os países.");
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  const filtered = countries.filter((c) =>
    c.name.common.toLowerCase().includes(search.toLowerCase()),
  );

  function renderItem({ item }) {
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate("Detalhes", { country: item })}
        activeOpacity={0.75}
      >
        <Image source={{ uri: item.flags.png }} style={styles.flag} />
        <View style={{ flex: 1 }}>
          <Text style={styles.country}>{item.name.common}</Text>
          <Text style={styles.capital}>
            Capital: {item.capital?.[0] ?? "—"}
          </Text>
        </View>
        <Text style={styles.arrow}>›</Text>
      </TouchableOpacity>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F0F4FF" }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Text style={styles.headerIcon}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Países</Text>
        <TouchableOpacity>
          <Text style={styles.headerIcon}>🔔</Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View style={styles.searchWrapper}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Pesquisar país..."
          placeholderTextColor="#aaa"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#1565FF"
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={filtered}
          renderItem={renderItem}
          keyExtractor={(item) => item.name.common}
          contentContainerStyle={{ paddingBottom: 10 }}
        />
      )}

      <BottomBar navigation={navigation} active="home" />
    </View>
  );
}

function Detalhes({ route, navigation }) {
  const { country } = route.params;
  const [isFav, setIsFav] = useState(false);

  useEffect(() => {
    checkFavorite();
  }, []);

  async function checkFavorite() {
    try {
      const raw = await AsyncStorage.getItem(FAVORITES_KEY);
      const favs = raw ? JSON.parse(raw) : [];
      setIsFav(favs.some((f) => f.name.common === country.name.common));
    } catch (_) {}
  }

  async function toggleFavorite() {
    try {
      const raw = await AsyncStorage.getItem(FAVORITES_KEY);
      let favs = raw ? JSON.parse(raw) : [];
      if (isFav) {
        favs = favs.filter((f) => f.name.common !== country.name.common);
        setIsFav(false);
        Alert.alert(
          "Removido",
          `${country.name.common} removido dos favoritos.`,
        );
      } else {
        favs.push(country);
        setIsFav(true);
        Alert.alert(
          "Adicionado",
          `${country.name.common} adicionado aos favoritos!`,
        );
      }
      await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favs));
    } catch (error) {
      console.log(error);
    }
  }

  function InfoRow({ icon, label, value }) {
    if (!value) return null;
    return (
      <View style={styles.infoRow}>
        <Text style={styles.infoIcon}>{icon}</Text>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView>
        {/* Flag Header */}
        <View style={{ position: "relative" }}>
          <Image
            source={{ uri: country.flags.png }}
            style={styles.detailFlag}
          />
          <TouchableOpacity
            style={styles.backFloating}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backFloatingText}>←</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.heartFloating}
            onPress={toggleFavorite}
          >
            <Text style={{ fontSize: 22 }}>{isFav ? "❤️" : "🤍"}</Text>
          </TouchableOpacity>
        </View>

        {/* Flag badge */}
        <View style={styles.detailFlagBadge}>
          <Image
            source={{ uri: country.flags.png }}
            style={styles.detailFlagBadgeImg}
          />
        </View>

        <View style={styles.detailBody}>
          <Text style={styles.detailName}>{country.name.common}</Text>
          <Text style={styles.detailOfficial}>{country.name.official}</Text>

          <View style={styles.infoCard}>
            <InfoRow icon="📍" label="Capital" value={country.capital?.[0]} />
            <InfoRow
              icon="👥"
              label="População"
              value={country.population?.toLocaleString("pt-BR")}
            />
            <InfoRow
              icon="🗣️"
              label="Idioma"
              value={Object.values(country.languages || {}).join(", ")}
            />
            <InfoRow
              icon="💰"
              label="Moeda"
              value={Object.values(country.currencies || {})
                .map((c) => `${c.name} (${c.symbol ?? ""})`)
                .join(", ")}
            />
            <InfoRow icon="🌍" label="Região" value={country.region} />
            <InfoRow icon="📌" label="Sub-região" value={country.subregion} />
            <InfoRow
              icon="🌐"
              label="Continente"
              value={country.continents?.[0]}
            />
            <InfoRow
              icon="🕐"
              label="Fuso horário"
              value={country.timezones?.[0]}
            />
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, isFav && styles.primaryButtonOutline]}
            onPress={toggleFavorite}
          >
            <Text
              style={[styles.primaryButtonText, isFav && { color: "#1565FF" }]}
            >
              {isFav
                ? "❤️  Remover dos Favoritos"
                : "🤍  Adicionar aos Favoritos"}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Favoritos({ navigation }) {
  const [favoritos, setFavoritos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadFavoritos);
    return unsubscribe;
  }, [navigation]);

  async function loadFavoritos() {
    try {
      const raw = await AsyncStorage.getItem(FAVORITES_KEY);
      setFavoritos(raw ? JSON.parse(raw) : []);
    } catch (_) {}
    setLoading(false);
  }

  async function removerFavorito(name) {
    const updated = favoritos.filter((f) => f.name.common !== name);
    setFavoritos(updated);
    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updated));
  }

  function renderItem({ item }) {
    return (
      <TouchableOpacity
        style={styles.favCard}
        onPress={() => navigation.navigate("Detalhes", { country: item })}
        activeOpacity={0.8}
      >
        <Image source={{ uri: item.flags.png }} style={styles.favImage} />
        <View style={{ flex: 1 }}>
          <Text style={styles.country}>{item.name.common}</Text>
          <Text style={styles.capital}>
            Capital: {item.capital?.[0] ?? "—"}
          </Text>
        </View>
        <TouchableOpacity onPress={() => removerFavorito(item.name.common)}>
          <Text style={{ fontSize: 22 }}>❤️</Text>
        </TouchableOpacity>
      </TouchableOpacity>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F0F4FF" }}>
      <View style={styles.header}>
        <TouchableOpacity>
          <Text style={styles.headerIcon}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Meus Favoritos</Text>
        <View style={{ width: 28 }} />
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#1565FF"
          style={{ marginTop: 40 }}
        />
      ) : favoritos.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={{ fontSize: 48 }}>🌍</Text>
          <Text style={styles.emptyText}>Nenhum favorito ainda.</Text>
          <Text style={{ color: "#aaa", textAlign: "center" }}>
            Explore países e adicione seus favoritos!
          </Text>
        </View>
      ) : (
        <FlatList
          data={favoritos}
          renderItem={renderItem}
          keyExtractor={(item) => item.name.common}
          contentContainerStyle={{ paddingBottom: 10 }}
        />
      )}

      <BottomBar navigation={navigation} active="favoritos" />
    </View>
  );
}

function Perfil({ navigation }) {
  const [perfil, setPerfil] = useState({ nome: "", email: "", foto: null });
  const [stats, setStats] = useState({
    favoritos: 0,
    visitados: 0,
    resenhas: 0,
  });

  useEffect(() => {
    const unsubscribe = navigation.addListener("focus", loadPerfil);
    return unsubscribe;
  }, [navigation]);

  async function loadPerfil() {
    try {
      const user = auth.currentUser;
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      const stored = raw ? JSON.parse(raw) : {};
      setPerfil({
        nome: stored.nome ?? user?.displayName ?? "Usuário",
        email: user?.email ?? "",
        foto: stored.foto ?? null,
      });

      const favsRaw = await AsyncStorage.getItem(FAVORITES_KEY);
      const favs = favsRaw ? JSON.parse(favsRaw) : [];
      setStats({ favoritos: favs.length, visitados: 0, resenhas: 0 });
    } catch (error) {
      console.log(error);
    }
  }

  async function sair() {
    Alert.alert(
      "Sair",
      "Deseja realmente sair?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Sair",
          style: "destructive",
          onPress: async () => {
            try {
              await signOut(auth);

              // volta para tela de login
              navigation.reset({
                index: 0,
                routes: [{ name: "Login" }],
              });
            } catch (error) {
              console.log(error);
              Alert.alert("Erro", "Não foi possível sair da conta.");
            }
          },
        },
      ],
      { cancelable: true },
    );
  }

  function MenuItem({ icon, label, onPress, danger }) {
    return (
      <TouchableOpacity
        style={styles.menuItem}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <Text style={styles.menuItemIcon}>{icon}</Text>
        <Text style={[styles.menuItemLabel, danger && { color: "#E53935" }]}>
          {label}
        </Text>
        {!danger && <Text style={styles.menuItemArrow}>›</Text>}
      </TouchableOpacity>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: "#F0F4FF" }}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity>
          <Text style={styles.headerIcon}>☰</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Meu Perfil</Text>
        <TouchableOpacity onPress={() => navigation.navigate("EditarPerfil")}>
          <Text style={styles.headerIcon}>✏️</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={{ paddingBottom: 80 }}>
        {/* Avatar */}
        <View style={styles.perfilAvatarSection}>
          <View style={styles.avatarWrapper}>
            {perfil.foto ? (
              <Image source={{ uri: perfil.foto }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Text style={{ fontSize: 48 }}>👤</Text>
              </View>
            )}
            <TouchableOpacity
              style={styles.avatarCamera}
              onPress={() => navigation.navigate("AlterarFoto")}
            >
              <Text style={{ fontSize: 14 }}>📷</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.perfilName}>{perfil.nome}</Text>
          <Text style={styles.perfilEmail}>{perfil.email}</Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.favoritos}</Text>
            <Text style={styles.statLabel}>Favoritos</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.visitados}</Text>
            <Text style={styles.statLabel}>Países visitados</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>{stats.resenhas}</Text>
            <Text style={styles.statLabel}>Resenhas</Text>
          </View>
        </View>

        {/* Menu */}
        <View style={styles.menuCard}>
          <MenuItem
            icon="✏️"
            label="Editar Perfil"
            onPress={() => navigation.navigate("EditarPerfil")}
          />
          <MenuItem
            icon="📷"
            label="Alterar Foto"
            onPress={() => navigation.navigate("AlterarFoto")}
          />
          <MenuItem
            icon="🔒"
            label="Alterar Senha"
            onPress={() => navigation.navigate("AlterarSenha")}
          />
          <MenuItem icon="🚪" label="Sair" onPress={sair} danger />
        </View>
      </ScrollView>

      <BottomBar navigation={navigation} active="perfil" />
    </View>
  );
}

function EditarPerfil({ navigation }) {
  const [nome, setNome] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      const stored = raw ? JSON.parse(raw) : {};
      setNome(stored.nome ?? auth.currentUser?.displayName ?? "");
    }
    load();
  }, []);

  async function salvar() {
    if (!nome.trim()) return Alert.alert("Erro", "Nome não pode ser vazio.");
    setLoading(true);
    try {
      await updateProfile(auth.currentUser, { displayName: nome });
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      const stored = raw ? JSON.parse(raw) : {};
      await AsyncStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({ ...stored, nome }),
      );
      Alert.alert("Sucesso", "Perfil atualizado!");
      navigation.goBack();
    } catch (error) {
      Alert.alert("Erro", error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F0F4FF" }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Perfil</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.formCard}>
        <Text style={styles.formLabel}>Nome completo</Text>
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>👤</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Seu nome"
            placeholderTextColor="#aaa"
            value={nome}
            onChangeText={setNome}
            autoCapitalize="words"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.primaryButton,
            { marginTop: 24 },
            loading && { opacity: 0.7 },
          ]}
          onPress={salvar}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>Salvar</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function AlterarSenha({ navigation }) {
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);
  const [mostrar, setMostrar] = useState(false);

  async function handleAlterarSenha() {
    if (!novaSenha || !confirmar)
      return Alert.alert("Erro", "Preencha todos os campos.");
    if (novaSenha.length < 6)
      return Alert.alert("Erro", "A senha deve ter pelo menos 6 caracteres.");
    if (novaSenha !== confirmar)
      return Alert.alert("Erro", "As senhas não coincidem.");

    setLoading(true);
    const resultado = await alterarSenha(novaSenha);
    setLoading(false);

    if (resultado.success) {
      Alert.alert("Sucesso", resultado.message, [
        { text: "OK", onPress: () => navigation.goBack() },
      ]);
    } else {
      Alert.alert("Erro", resultado.message);
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F0F4FF" }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Alterar Senha</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.formCard}>
        <Text style={styles.formLabel}>Nova senha</Text>
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>🔒</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Nova senha"
            placeholderTextColor="#aaa"
            value={novaSenha}
            onChangeText={setNovaSenha}
            secureTextEntry={!mostrar}
            autoCapitalize="none"
          />
          <TouchableOpacity onPress={() => setMostrar(!mostrar)}>
            <Text style={styles.eyeIcon}>{mostrar ? "🙈" : "👁️"}</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.formLabel, { marginTop: 16 }]}>
          Confirmar nova senha
        </Text>
        <View style={styles.inputWrapper}>
          <Text style={styles.inputIcon}>🔒</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Confirmar senha"
            placeholderTextColor="#aaa"
            value={confirmar}
            onChangeText={setConfirmar}
            secureTextEntry={!mostrar}
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity
          style={[
            styles.primaryButton,
            { marginTop: 24 },
            loading && { opacity: 0.7 },
          ]}
          onPress={handleAlterarSenha}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.primaryButtonText}>Alterar Senha</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

function AlterarFoto({ navigation }) {
  const [foto, setFoto] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    async function loadFoto() {
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      const stored = raw ? JSON.parse(raw) : {};
      setFoto(stored.foto ?? null);
    }
    loadFoto();
  }, []);

  // Placeholder: opens image picker (requires expo-image-picker in real project)
  async function escolherGaleria() {
    try {
      // pedir permissão
      const permissionResult =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert(
          "Permissão negada",
          "É necessário permitir acesso à galeria.",
        );
        return;
      }

      // abrir galeria
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });

      // usuário cancelou
      if (result.canceled) return;

      // pegar imagem
      const imageUri = result.assets[0].uri;

      // atualizar preview
      setFoto(imageUri);

      // salvar no AsyncStorage
      const raw = await AsyncStorage.getItem(PROFILE_KEY);
      const stored = raw ? JSON.parse(raw) : {};

      await AsyncStorage.setItem(
        PROFILE_KEY,
        JSON.stringify({
          ...stored,
          foto: imageUri,
        }),
      );

      Alert.alert("Sucesso", "Foto atualizada!");
    } catch (error) {
      console.log(error);
      Alert.alert("Erro", "Não foi possível selecionar a imagem.");
    }
  }

  <TouchableOpacity
    style={styles.outlineButton}
    onPress={escolherGaleria}
  ></TouchableOpacity>;

  function tirarFoto() {
    Alert.alert(
      "Câmera",
      "Esta funcionalidade requer expo-camera ou expo-image-picker instalado no projeto Expo.",
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#F0F4FF" }}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.headerIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Alterar Foto</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.alterarFotoBody}>
        {/* Preview */}
        <View style={styles.avatarWrapper}>
          {foto ? (
            <Image source={{ uri: foto }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <Text style={{ fontSize: 56 }}>👤</Text>
            </View>
          )}
          <View style={styles.avatarCamera}>
            <Text style={{ fontSize: 16 }}>📷</Text>
          </View>
        </View>

        <Text style={styles.alterarFotoTitle}>Escolha uma imagem</Text>
        <Text style={styles.alterarFotoSubtitle}>
          Sua foto será enviada para o Cloudinary
        </Text>

        {uploading && (
          <ActivityIndicator color="#1565FF" style={{ marginVertical: 12 }} />
        )}

        <TouchableOpacity
          style={styles.outlineButton}
          onPress={escolherGaleria}
        >
          <Text style={styles.outlineButtonIcon}>🖼️</Text>
          <Text style={styles.outlineButtonText}>Escolher da Galeria</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.primaryButton, { marginTop: 12 }]}
          onPress={tirarFoto}
        >
          <Text style={styles.primaryButtonText}>📷 Tirar Foto</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const BLUE = "#1565FF";
const LIGHT_BG = "#F0F4FF";

const styles = StyleSheet.create({
  loginContainer: { flex: 1, backgroundColor: LIGHT_BG },
  loginScroll: {
    flexGrow: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  loginHero: { alignItems: "center", paddingTop: 48, paddingBottom: 24 },
  loginGlobe: { fontSize: 64 },
  loginTitle: {
    fontSize: 34,
    fontWeight: "900",
    color: BLUE,
    textAlign: "center",
    letterSpacing: 1.5,
    marginTop: 8,
  },
  loginSubtitle: { color: "#555", fontSize: 15, marginTop: 4 },
  loginCard: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 24,
    shadowColor: "#1565FF",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 6,
  },
  loginFooter: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 20,
  },
  loginFooterText: { color: "#666" },

  // ── Cadastro ──
  cadastroContainer: { flex: 1, backgroundColor: "#fff" },
  cadastroScroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
  },
  cadastroTitle: {
    fontSize: 28,
    fontWeight: "900",
    color: "#111",
    marginBottom: 4,
    marginTop: 8,
  },
  cadastroSubtitle: { color: "#777", fontSize: 14, marginBottom: 24 },
  backButton: { marginBottom: 8 },
  backArrow: { fontSize: 24, color: BLUE },

  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7FF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 4,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#E0E7FF",
  },
  inputIcon: { fontSize: 18, marginRight: 8 },
  inputField: { flex: 1, fontSize: 15, color: "#111", paddingVertical: 10 },
  eyeIcon: { fontSize: 18, paddingLeft: 6 },
  errorText: {
    color: "#E53935",
    fontSize: 13,
    marginBottom: 10,
    marginTop: -6,
  },

  primaryButton: {
    backgroundColor: BLUE,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
    shadowColor: BLUE,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  primaryButtonText: { color: "#fff", fontSize: 17, fontWeight: "700" },
  primaryButtonOutline: {
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: BLUE,
  },
  outlineButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: BLUE,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 12,
    backgroundColor: "#EEF3FF",
  },
  outlineButtonIcon: { fontSize: 18, marginRight: 8 },
  outlineButtonText: { color: BLUE, fontWeight: "700", fontSize: 16 },
  linkText: { color: BLUE, fontWeight: "700" },

  header: {
    backgroundColor: BLUE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 44,
    paddingBottom: 16,
  },
  headerTitle: { color: "#fff", fontSize: 20, fontWeight: "800" },
  headerIcon: { fontSize: 22, color: "#fff" },

  searchWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    margin: 14,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  searchIcon: { fontSize: 18, marginRight: 8 },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 10, color: "#111" },

  card: {
    backgroundColor: "#fff",
    marginHorizontal: 14,
    marginVertical: 5,
    padding: 14,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  flag: { width: 58, height: 38, borderRadius: 4, marginRight: 14 },
  country: { fontSize: 16, fontWeight: "700", color: "#111" },
  capital: { color: "#888", fontSize: 13, marginTop: 2 },
  arrow: { fontSize: 26, color: "#ccc" },

  favCard: {
    backgroundColor: "#fff",
    marginHorizontal: 14,
    marginVertical: 5,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  favImage: { width: 90, height: 70 },

  detailFlag: { width: "100%", height: 230 },
  detailFlagBadge: {
    position: "absolute",
    bottom: -20,
    left: 20,
    zIndex: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  detailFlagBadgeImg: { width: 70, height: 48, borderRadius: 6 },
  detailBody: { paddingHorizontal: 20, paddingTop: 36, paddingBottom: 32 },
  detailName: { fontSize: 32, fontWeight: "900", color: "#111" },
  detailOfficial: {
    color: "#888",
    fontSize: 16,
    marginTop: 2,
    marginBottom: 20,
  },
  infoCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 4,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderColor: "#F0F0F0",
  },
  infoIcon: { fontSize: 18, width: 30 },
  infoLabel: { flex: 1, color: "#555", fontSize: 15 },
  infoValue: {
    color: "#111",
    fontSize: 15,
    fontWeight: "600",
    textAlign: "right",
    maxWidth: "50%",
  },
  backFloating: {
    position: "absolute",
    top: 48,
    left: 16,
    backgroundColor: "rgba(0,0,0,0.35)",
    borderRadius: 20,
    padding: 8,
    paddingHorizontal: 12,
  },
  backFloatingText: { color: "#fff", fontSize: 18, fontWeight: "700" },
  heartFloating: {
    position: "absolute",
    top: 48,
    right: 16,
    backgroundColor: "rgba(255,255,255,0.9)",
    borderRadius: 20,
    padding: 8,
  },

  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-around",
    paddingVertical: 12,
    paddingBottom: 20,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderColor: "#E8EEF8",
  },
  bottomItem: { alignItems: "center" },
  bottomIcon: { fontSize: 22 },
  bottomLabel: { fontSize: 11, color: "#999", marginTop: 2 },
  bottomLabelActive: { color: BLUE, fontWeight: "700" },

  perfilAvatarSection: {
    alignItems: "center",
    paddingTop: 24,
    paddingBottom: 8,
  },
  avatarWrapper: { position: "relative", marginBottom: 12 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: {
    backgroundColor: "#E0E7FF",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarCamera: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: BLUE,
    borderRadius: 14,
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#fff",
  },
  perfilName: { fontSize: 22, fontWeight: "800", color: "#111" },
  perfilEmail: { color: "#888", fontSize: 14, marginTop: 2 },
  statsRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 16,
    marginVertical: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  statItem: { flex: 1, alignItems: "center" },
  statNumber: { fontSize: 24, fontWeight: "900", color: BLUE },
  statLabel: { fontSize: 12, color: "#888", marginTop: 2, textAlign: "center" },
  statDivider: { width: 1, backgroundColor: "#EEE" },
  menuCard: {
    backgroundColor: "#fff",
    marginHorizontal: 20,
    borderRadius: 16,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderColor: "#F5F5F5",
  },
  menuItemIcon: { fontSize: 20, width: 32 },
  menuItemLabel: { flex: 1, fontSize: 15, color: "#111", fontWeight: "500" },
  menuItemArrow: { fontSize: 20, color: "#ccc" },

  alterarFotoBody: {
    flex: 1,
    alignItems: "center",
    padding: 32,
    paddingTop: 40,
  },
  alterarFotoTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: "#111",
    marginTop: 20,
  },
  alterarFotoSubtitle: {
    color: "#888",
    fontSize: 14,
    marginTop: 4,
    marginBottom: 28,
  },

  formCard: {
    backgroundColor: "#fff",
    margin: 20,
    borderRadius: 20,
    padding: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#444",
    marginBottom: 8,
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#333",
    marginTop: 12,
    marginBottom: 6,
  },
});
