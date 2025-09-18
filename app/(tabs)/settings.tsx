import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Settings, User, Bell, Heart, Phone, Mail, Shield, CircleHelp as HelpCircle, ChevronRight, TestTube, Activity, Edit2, Save, X } from 'lucide-react-native';
import { Users, UserCheck, LogOut } from 'lucide-react-native';
import NotificationService from '@/utils/notifications';
import { Notification } from '@/types';
import { useThemeContext } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { useSessionUser, useUser } from '@/context/UserContext';
import { useRoleNavigation } from '@/hooks/useRoleNavigation';
import { useRouter } from 'expo-router';
import ThemeToggle from '@/components/ThemeToggle';

export default function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [emergencyAlertsEnabled, setEmergencyAlertsEnabled] = React.useState(true);

  // États pour l'édition de profil
  const [editingName, setEditingName] = React.useState(false);
  const [editingPhone, setEditingPhone] = React.useState(false);
  const [editingEmail, setEditingEmail] = React.useState(false);
  const [tempName, setTempName] = React.useState('');
  const [tempPhone, setTempPhone] = React.useState('');
  const [tempEmail, setTempEmail] = React.useState('');
  const [updating, setUpdating] = React.useState(false);
  const { colors } = useThemeContext();
  const { signOut } = useAuth();
  const { profile } = useSessionUser();
  const { updateUserProfile } = useUser();
  const { navigateToCurrentRoleHome } = useRoleNavigation();
  const router = useRouter();

  const triggerTestNotification = () => {
    const testNotification: Notification = {
      id: Date.now().toString(),
      title: 'Test de notification',
      message: 'Marie Dubois vient d\'arriver chez Mme Dupont pour les soins du matin',
      timestamp: new Date().toISOString(),
      type: 'info',
      read: false
    };
    
    NotificationService.getInstance().simulateNotification(testNotification);
  };


  const handleSignOut = async () => {
    await signOut();
  };

  // Fonctions d'édition de profil
  const startEditingName = () => {
    setTempName(profile?.full_name || '');
    setEditingName(true);
  };

  const startEditingPhone = () => {
    setTempPhone(profile?.phone_number || '');
    setEditingPhone(true);
  };

  const startEditingEmail = () => {
    setTempEmail(profile?.email || '');
    setEditingEmail(true);
  };

  const cancelEditing = () => {
    setEditingName(false);
    setEditingPhone(false);
    setEditingEmail(false);
    setTempName('');
    setTempPhone('');
    setTempEmail('');
  };

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const updateProfileField = async (field: 'full_name' | 'phone_number' | 'email', value: string) => {
    try {
      setUpdating(true);

      // Validation
      if (field === 'full_name' && !value.trim()) {
        Alert.alert('Erreur', 'Le nom ne peut pas être vide');
        return;
      }

      if (field === 'email' && !validateEmail(value)) {
        Alert.alert('Erreur', 'Veuillez entrer un email valide');
        return;
      }

      const result = await updateUserProfile({ [field]: value });

      if (result.error) {
        Alert.alert('Erreur', result.error);
      } else {
        Alert.alert('Succès', 'Profil mis à jour avec succès');
        cancelEditing();
      }
    } catch (error) {
      Alert.alert('Erreur', 'Une erreur est survenue lors de la mise à jour');
    } finally {
      setUpdating(false);
    }
  };

  const handleRoleUpdate = async (newRole: 'intervenant' | 'aidant') => {
    console.log('Changing role to:', newRole);
    const { error } = await updateUserProfile({ role: newRole });
    if (error) {
      console.error('Erreur lors de la mise à jour du rôle:', error);
    } else {
      console.log('Role updated successfully, navigating to new role home');
      // Naviguer vers la nouvelle interface après changement de rôle
      setTimeout(() => {
        navigateToCurrentRoleHome();
      }, 500); // Petit délai pour que le contexte se mette à jour
    }
  };

  const RoleSelector = () => (
    <View style={[styles.roleSelector, { backgroundColor: colors.surface }]}>
      <Text style={[styles.roleSelectorTitle, { color: colors.textTertiary }]}>Interface utilisateur</Text>
      <View style={[styles.roleOptions, { backgroundColor: colors.surfaceSecondary }]}>
        <TouchableOpacity
          style={[
            styles.roleOption,
            profile?.role === 'aidant' && [styles.activeRoleOption, { backgroundColor: colors.primary }]
          ]}
          onPress={() => handleRoleUpdate('aidant')}
        >
          <Users size={16} color={profile?.role === 'aidant' ? '#FFFFFF' : colors.textTertiary} />
          <Text style={[
            styles.roleOptionText,
            { color: colors.textTertiary },
            profile?.role === 'aidant' && styles.activeRoleOptionText
          ]}>
            Proche aidant
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.roleOption,
            profile?.role === 'intervenant' && [styles.activeRoleOption, { backgroundColor: colors.primary }]
          ]}
          onPress={() => handleRoleUpdate('intervenant')}
        >
          <UserCheck size={16} color={profile?.role === 'intervenant' ? '#FFFFFF' : colors.textTertiary} />
          <Text style={[
            styles.roleOptionText,
            { color: colors.textTertiary },
            profile?.role === 'intervenant' && styles.activeRoleOptionText
          ]}>
            Professionnel de santé
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    onPress, 
    rightElement 
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    rightElement?: React.ReactNode;
  }) => (
    <TouchableOpacity style={styles.settingItem} onPress={onPress}>
      <View style={styles.settingLeft}>
        <View style={styles.iconContainer}>
          {icon}
        </View>
        <View style={styles.settingContent}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={[styles.settingSubtitle, { color: colors.textSecondary }]}>{subtitle}</Text>}
        </View>
      </View>
      {rightElement || <ChevronRight size={20} color="#9CA3AF" />}
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      backgroundColor: colors.surface,
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    titleContainer: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    title: {
      marginLeft: 8,
      fontSize: 28,
      fontWeight: '700',
      color: colors.text,
    },
    scrollView: {
      flex: 1,
    },
    section: {
      backgroundColor: colors.surface,
      marginTop: 16,
      paddingVertical: 8,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      paddingHorizontal: 20,
      paddingVertical: 12,
    },
    settingItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.borderLight,
    },
    settingLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    iconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.surfaceSecondary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 12,
    },
    settingContent: {
      flex: 1,
    },
    settingTitle: {
      fontSize: 16,
      fontWeight: '500',
    },
    settingSubtitle: {
      fontSize: 14,
      marginTop: 2,
    },
    roleSelector: {
      marginTop: 16,
      paddingVertical: 16,
      paddingHorizontal: 20,
    },
    roleSelectorTitle: {
      fontSize: 14,
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 16,
    },
    roleOptions: {
      flexDirection: 'row',
      borderRadius: 12,
      padding: 4,
    },
    roleOption: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 8,
      gap: 8,
    },
    activeRoleOption: {
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 3,
    },
    roleOptionText: {
      fontSize: 14,
      fontWeight: '500',
    },
    activeRoleOptionText: {
      color: '#FFFFFF',
      fontWeight: '600',
    },
    themeSection: {
      backgroundColor: colors.surface,
      marginTop: 16,
      paddingVertical: 16,
      paddingHorizontal: 20,
    },
    themeSectionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textTertiary,
      textTransform: 'uppercase',
      letterSpacing: 0.5,
      marginBottom: 16,
    },
    footer: {
      padding: 20,
      alignItems: 'center',
      marginTop: 32,
    },
    appVersion: {
      fontSize: 14,
      color: colors.textTertiary,
      fontWeight: '500',
    },
    footerText: {
      fontSize: 12,
      color: colors.textTertiary,
      marginTop: 4,
      textAlign: 'center',
    },
    // Styles pour les modales
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    modalContent: {
      width: '100%',
      maxWidth: 400,
      borderRadius: 12,
      padding: 20,
      elevation: 5,
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
    },
    modalHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 20,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
    },
    modalInput: {
      borderWidth: 1,
      borderRadius: 8,
      padding: 12,
      fontSize: 16,
      marginBottom: 20,
    },
    modalButtons: {
      flexDirection: 'row',
      gap: 12,
    },
    modalButton: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 12,
      paddingHorizontal: 20,
      borderRadius: 8,
      gap: 8,
    },
    cancelButton: {
      borderWidth: 1,
    },
    saveButton: {
      backgroundColor: '#3B82F6',
    },
    cancelButtonText: {
      fontSize: 14,
      fontWeight: '500',
    },
    saveButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.titleContainer}>
          <Settings size={28} color="#3B82F6" />
          <Text style={[styles.title, { color: colors.text }]}>Paramètres</Text>
        </View>
      </View>

      <ScrollView style={styles.scrollView}>
        <RoleSelector />

        <View style={styles.themeSection}>
          <Text style={styles.themeSectionTitle}>Apparence</Text>
          <ThemeToggle />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>Profil</Text>
          <SettingItem
            icon={<User size={20} color="#6B7280" />}
            title={profile?.full_name || 'Utilisateur'}
            subtitle={profile?.role === 'aidant' ? 'Proche aidant' : 'Professionnel de santé'}
            onPress={startEditingName}
            rightElement={<Edit2 size={16} color={colors.textSecondary} />}
          />
          <SettingItem
            icon={<Phone size={20} color="#6B7280" />}
            title="Téléphone"
            subtitle={profile?.phone_number || 'Non renseigné'}
            onPress={startEditingPhone}
            rightElement={<Edit2 size={16} color={colors.textSecondary} />}
          />
          <SettingItem
            icon={<Mail size={20} color="#6B7280" />}
            title="Email"
            subtitle={profile?.email || 'Non renseigné'}
            onPress={startEditingEmail}
            rightElement={<Edit2 size={16} color={colors.textSecondary} />}
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>Notifications</Text>
          <SettingItem
            icon={<Bell size={20} color="#6B7280" />}
            title="Notifications push"
            subtitle="Recevoir les alertes en temps réel"
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: '#E5E7EB', true: '#3B82F6' }}
                thumbColor={notificationsEnabled ? '#FFFFFF' : '#9CA3AF'}
              />
            }
          />
          <SettingItem
            icon={<Heart size={20} color="#EF4444" />}
            title="Alertes d'urgence"
            subtitle="Notifications prioritaires"
            rightElement={
              <Switch
                value={emergencyAlertsEnabled}
                onValueChange={setEmergencyAlertsEnabled}
                trackColor={{ false: '#E5E7EB', true: '#EF4444' }}
                thumbColor={emergencyAlertsEnabled ? '#FFFFFF' : '#9CA3AF'}
              />
            }
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>Sécurité et confidentialité</Text>
          <SettingItem
            icon={<Shield size={20} color="#6B7280" />}
            title="Confidentialité des données"
            subtitle="Gérer l'utilisation de vos données"
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>Support</Text>
          <SettingItem
            icon={<TestTube size={20} color="#6B7280" />}
            title="Déclencher notification test"
            subtitle="Tester les notifications push"
            onPress={triggerTestNotification}
          />
          <SettingItem
            icon={<HelpCircle size={20} color="#6B7280" />}
            title="Centre d'aide"
            subtitle="FAQ et guides d'utilisation"
          />
          <SettingItem
            icon={<Phone size={20} color="#6B7280" />}
            title="Contacter le support"
            subtitle="Assistance téléphonique 24h/7j"
          />
        </View>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>Compte</Text>
          <SettingItem
            icon={<LogOut size={20} color="#EF4444" />}
            title="Se déconnecter"
            subtitle="Fermer la session"
            onPress={handleSignOut}
          />
        </View>


        <View style={styles.footer}>
          <Text style={[styles.appVersion, { color: colors.textTertiary }]}>PhilSafe v1.0.0</Text>
          <Text style={[styles.footerText, { color: colors.textTertiary }]}>
            Développé avec ❤️ pour les proches aidants
          </Text>
        </View>
      </ScrollView>

      {/* Modal d'édition du nom */}
      <Modal visible={editingName} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Modifier le nom</Text>
              <TouchableOpacity onPress={cancelEditing}>
                <X size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.modalInput, { color: colors.text, borderColor: colors.border }]}
              value={tempName}
              onChangeText={setTempName}
              placeholder="Votre nom complet"
              placeholderTextColor={colors.textSecondary}
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { borderColor: colors.border }]}
                onPress={cancelEditing}
                disabled={updating}
              >
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, { backgroundColor: colors.primary }]}
                onPress={() => updateProfileField('full_name', tempName)}
                disabled={updating || !tempName.trim()}
              >
                <Save size={16} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {updating ? 'Sauvegarde...' : 'Sauvegarder'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal d'édition du téléphone */}
      <Modal visible={editingPhone} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Modifier le téléphone</Text>
              <TouchableOpacity onPress={cancelEditing}>
                <X size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.modalInput, { color: colors.text, borderColor: colors.border }]}
              value={tempPhone}
              onChangeText={setTempPhone}
              placeholder="Votre numéro de téléphone"
              placeholderTextColor={colors.textSecondary}
              keyboardType="phone-pad"
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { borderColor: colors.border }]}
                onPress={cancelEditing}
                disabled={updating}
              >
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, { backgroundColor: colors.primary }]}
                onPress={() => updateProfileField('phone_number', tempPhone)}
                disabled={updating}
              >
                <Save size={16} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {updating ? 'Sauvegarde...' : 'Sauvegarder'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal d'édition de l'email */}
      <Modal visible={editingEmail} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Modifier l'email</Text>
              <TouchableOpacity onPress={cancelEditing}>
                <X size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.modalInput, { color: colors.text, borderColor: colors.border }]}
              value={tempEmail}
              onChangeText={setTempEmail}
              placeholder="Votre adresse email"
              placeholderTextColor={colors.textSecondary}
              keyboardType="email-address"
              autoCapitalize="none"
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, { borderColor: colors.border }]}
                onPress={cancelEditing}
                disabled={updating}
              >
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Annuler</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, { backgroundColor: colors.primary }]}
                onPress={() => updateProfileField('email', tempEmail)}
                disabled={updating || !tempEmail.trim()}
              >
                <Save size={16} color="#FFFFFF" />
                <Text style={styles.saveButtonText}>
                  {updating ? 'Sauvegarde...' : 'Sauvegarder'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
