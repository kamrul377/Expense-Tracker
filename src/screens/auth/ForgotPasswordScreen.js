// import React, { useState } from 'react';
// import { Text } from 'react-native';
// import Screen from '../../components/Screen';
// import { Button, Input } from '../../components/ui';
// import { useAuth } from '../../context/AuthContext';
// import { colors } from '../../constants/theme';
// import { authMessage } from '../../utils/authErrors';
// import CustomAlert from '../../components/CustomAlert';

// export default function ForgotPasswordScreen({ navigation }) {
//   const { resetPassword } = useAuth();
//   const [email, setEmail] = useState('');
//   const [busy, setBusy] = useState(false);

//   // Custom Alert State
//   const [alertData, setAlertData] = useState({
//     visible: false,
//     title: '',
//     message: '',
//     type: 'warning',
//     onConfirm: null,
//   });

//   const showAlert = (title, message, type = 'warning', onConfirm = null) => {
//     setAlertData({ visible: true, title, message, type, onConfirm });
//   };

//   const handleCloseAlert = () => {
//     const callback = alertData.onConfirm;
//     setAlertData({ ...alertData, visible: false, onConfirm: null });
//     if (callback) callback();
//   };

//   const submit = async () => {
//     if (!email.trim()) return showAlert('Missing info', 'Enter your email.', 'warning');
//     setBusy(true);
//     try {
//       await resetPassword(email);
//       showAlert(
//         'Email sent',
//         'Check your inbox for the password reset link.',
//         'success',
//         () => navigation.goBack()
//       );
//     } catch (e) {
//       showAlert('Error', authMessage(e), 'error');
//     }
//     setBusy(false);
//   };

//   return (
//     <Screen>
//       <Text style={{ color: colors.muted, marginBottom: 16 }}>
//         Enter your account email and we will send you a link to reset your password.
//       </Text>
//       <Input
//         label="Email"
//         keyboardType="email-address"
//         autoCapitalize="none"
//         value={email}
//         onChangeText={setEmail}
//         placeholder="you@example.com"
//       />
//       <Button title="Send Reset Link" onPress={submit} loading={busy} />

//       {/* Custom Animated Alert Modal */}
//       <CustomAlert
//         visible={alertData.visible}
//         title={alertData.title}
//         message={alertData.message}
//         type={alertData.type}
//         onClose={handleCloseAlert}
//       />
//     </Screen>
//   );
// }






import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons as Icon } from '@expo/vector-icons';
import Screen from '../../components/Screen';
import { Button, Input } from '../../components/ui';
import { useAuth } from '../../context/AuthContext';
import { authMessage } from '../../utils/authErrors';
import CustomAlert from '../../components/CustomAlert';

export default function ForgotPasswordScreen({ navigation }) {
  const { resetPassword, colors } = useAuth();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [alertData, setAlertData] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'warning',
    onConfirm: null,
  });

  const showAlert = (title, message, type = 'warning', onConfirm = null) => {
    setAlertData({ visible: true, title, message, type, onConfirm });
  };

  const handleCloseAlert = () => {
    const callback = alertData.onConfirm;
    setAlertData({ ...alertData, visible: false, onConfirm: null });
    if (callback) callback();
  };

  const submit = async () => {
    const value = email.trim();
    if (!value) return showAlert('Missing info', 'Enter your email.');
    if (!/^\S+@\S+\.\S+$/.test(value)) {
      return showAlert('Invalid email', 'Enter a valid email address.');
    }
    setBusy(true);
    try {
      await resetPassword(value);
      showAlert('Email sent', 'Check your inbox for the password reset link.', 'success', () =>
        navigation.goBack()
      );
    } catch (e) {
      showAlert('Error', authMessage(e), 'error');
    }
    setBusy(false);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View style={styles.iconWrap}>
          <Icon name="lock-reset" size={34} color={colors.primary} />
        </View>
        <Text style={styles.title}>Forgot your password?</Text>
        <Text style={styles.subtitle}>
          Enter your account email and we will send you a link to reset your password.
        </Text>
      </View>

      <View style={styles.card}>
        <Input
          label="Email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          returnKeyType="send"
          onSubmitEditing={() => !busy && submit()}
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
        />
        <Button title="Send reset link" onPress={submit} loading={busy} />
      </View>

      <TouchableOpacity
        onPress={() => navigation.goBack()}
        accessibilityRole="button"
        style={styles.backLink}
      >
        <Icon name="arrow-left" size={18} color={colors.primary} />
        <Text style={styles.backText}>Back to sign in</Text>
      </TouchableOpacity>

      <CustomAlert
        visible={alertData.visible}
        title={alertData.title}
        message={alertData.message}
        type={alertData.type}
        onClose={handleCloseAlert}
      />
    </Screen>
  );
}

const createStyles = (colors) =>
  StyleSheet.create({
    header: { alignItems: 'center', marginTop: 24, marginBottom: 24, paddingHorizontal: 12 },
    iconWrap: {
      width: 72,
      height: 72,
      borderRadius: 36,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.primary + '1A',
      marginBottom: 16,
    },
    title: { color: colors.text, fontSize: 22, fontWeight: '700', textAlign: 'center' },
    subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 8 },
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      padding: 16,
    },
    backLink: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      marginTop: 12,
      paddingVertical: 12,
    },
    backText: { color: colors.primary, fontSize: 14, fontWeight: '600' },
  });