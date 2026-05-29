import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

const resources = {
  en: {
    translation: {
      "settings": "Settings",
      "preferences": "Preferences",
      "display_theme": "Display Theme",
      "default_network": "Default Network",
      "app_language": "App Language",
      "account": "Account",
      "connected_wallet": "Connected Wallet",
      "disconnect": "Disconnect",
      "home": "Home",
      "markets": "Markets",
      "trade": "Trade",
      "transaction_history": "Transaction History",
      "support": "Support",
      "about": "About",
      "contact": "Contact",
      "login": "Login",
      "signup": "Sign Up",
      "connect_wallet": "Connect Wallet",
      "disconnect_wallet": "Disconnect Wallet",
      "navigation": "Navigation",
      "swap": "Swap",
      "select_a_token": "Select a token",
      "search_placeholder": "Search name or ticker",
      "slippage_tolerance": "Slippage Tolerance",
      "est_gas_fee": "Est. Gas Fee",
      "balance": "Balance"
    }
  },
  es: {
    translation: {
      "settings": "Configuración",
      "preferences": "Preferencias",
      "display_theme": "Tema de pantalla",
      "default_network": "Red predeterminada",
      "app_language": "Idioma de la aplicación",
      "account": "Cuenta",
      "connected_wallet": "Billetera conectada",
      "disconnect": "Desconectar",
      "home": "Inicio",
      "markets": "Mercados",
      "trade": "Comerciar",
      "transaction_history": "Historial de transacciones",
      "support": "Soporte",
      "about": "Acerca de",
      "contact": "Contacto",
      "login": "Iniciar sesión",
      "signup": "Registrarse",
      "connect_wallet": "Conectar billetera",
      "disconnect_wallet": "Desconectar billetera",
      "navigation": "Navegación",
      "swap": "Intercambio",
      "select_a_token": "Seleccionar un token",
      "search_placeholder": "Buscar nombre o ticker",
      "slippage_tolerance": "Tolerancia al deslizamiento",
      "est_gas_fee": "Tarifa de gas est.",
      "balance": "Saldo"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;