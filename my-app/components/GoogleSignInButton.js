import React, { useEffect } from "react";
import { TouchableOpacity, Text, StyleSheet, Alert } from "react-native";
import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { makeRedirectUri } from "expo-auth-session";

WebBrowser.maybeCompleteAuthSession();

export default function GoogleSignInButton({ onLoginSuccess }) {
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: "777488827877-8vu4h5l81ue9bko9sbmsdjk5pmmomnr4.apps.googleusercontent.com",
    androidClientId: "777488827877-qlnm4ueuoplnin5eebf5lkt3pai7cjme.apps.googleusercontent.com",
    redirectUri: makeRedirectUri({ useProxy: true }), // ✅ Use Expo's proxy redirect
    hostedDomain: "tce.edu", // ✅ Limit login to TCE domain
  });

  useEffect(() => {
    if (response?.type === "success") {
      const { authentication } = response;

      // Get Google user info
      fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
        headers: { Authorization: `Bearer ${authentication.accessToken}` },
      })
        .then((res) => res.json())
        .then(async (userInfo) => {
          if (!userInfo.email.endsWith("@tce.edu") && !userInfo.email.endsWith("@student.tce.edu")) {
            Alert.alert("Access Denied", "Please use your TCE email address.");
            return;
          }

          // Send to backend
          const backendResponse = await fetch("http://192.168.31.173:5000/api/google-login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: userInfo.email,
              fullName: userInfo.name,
              googleId: userInfo.id,
            }),
          });

          const data = await backendResponse.json();
          if (data.success) {
            onLoginSuccess(data.user);
          } else {
            Alert.alert("Login Failed", data.error || "Please try again");
          }
        })
        .catch((err) => {
          console.error("Google login error:", err);
          Alert.alert("Error", "Something went wrong during sign-in");
        });
    }
  }, [response]);

  return (
    <TouchableOpacity
      style={styles.button}
      disabled={!request}
      onPress={() => promptAsync({ useProxy: true, prompt: "select_account" })}
    >
      <Text style={styles.buttonText}>Sign in with Google</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#DB4437",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
    width: "100%",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
