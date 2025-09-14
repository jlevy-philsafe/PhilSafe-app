import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';
import { User, Phone, Mail, Badge, UserCheck, UserX } from 'lucide-react-native';
import { useThemeContext } from '@/context/ThemeContext';
import { Intervenant, IntervenantWithAccount } from '@/services/supabaseService';

interface IntervenantCardProps {
  intervenant: Intervenant | IntervenantWithAccount;
  showContact?: boolean;
  showAccountStatus?: boolean;
  onPress?: () => void;
  onCall?: (phoneNumber: string) => void;
  onEmail?: (email: string) => void;
  style?: any;
}

export default function IntervenantCard({
  intervenant,
  showContact = true,
  showAccountStatus = false,
  onPress,
  onCall,
  onEmail,
  style
}: IntervenantCardProps) {
  const { colors } = useThemeContext();

  const handleCall = (phoneNumber: string) => {
    if (onCall) {
      onCall(phoneNumber);
    } else {
      Linking.openURL(`tel:${phoneNumber}`);
    }
  };

  const handleEmail = (email: string) => {
    if (onEmail) {
      onEmail(email);
    } else {
      Linking.openURL(`mailto:${email}`);
    }
  };

  const isIntervenantWithAccount = (interv: any): interv is IntervenantWithAccount => {
    return 'has_user_account' in interv;
  };

  const hasAccount = isIntervenantWithAccount(intervenant) ? intervenant.has_user_account : false;

  const styles = StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 3,
    },
    cardInactive: {
      opacity: 0.6,
      borderColor: colors.textTertiary,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    avatar: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
    },
    userInfo: {
      marginLeft: 12,
      flex: 1,
    },
    name: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 2,
    },
    speciality: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    statusContainer: {
      alignItems: 'flex-end',
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      marginBottom: 4,
    },
    statusBadgeActive: {
      backgroundColor: colors.success + '20',
    },
    statusBadgeInactive: {
      backgroundColor: colors.error + '20',
    },
    statusText: {
      fontSize: 10,
      fontWeight: '500',
      marginLeft: 4,
    },
    statusTextActive: {
      color: colors.success,
    },
    statusTextInactive: {
      color: colors.error,
    },
    accountBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.primary + '20',
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 8,
    },
    accountBadgeText: {
      fontSize: 10,
      color: colors.primary,
      fontWeight: '500',
      marginLeft: 2,
    },
    contactSection: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingTop: 12,
      marginTop: 8,
    },
    contactRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    contactText: {
      marginLeft: 8,
      fontSize: 14,
      color: colors.text,
      flex: 1,
    },
    contactButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: colors.primaryLight,
    },
    noContactText: {
      fontSize: 12,
      color: colors.textTertiary,
      fontStyle: 'italic',
      textAlign: 'center',
      marginTop: 8,
    },
    inactiveOverlay: {
      position: 'absolute',
      top: 8,
      right: 8,
      backgroundColor: colors.error,
      paddingHorizontal: 6,
      paddingVertical: 2,
      borderRadius: 4,
    },
    inactiveText: {
      fontSize: 10,
      color: 'white',
      fontWeight: '500',
    },
  });

  const CardContent = () => (
    <>
      {!intervenant.is_active && (
        <View style={styles.inactiveOverlay}>
          <Text style={styles.inactiveText}>INACTIF</Text>
        </View>
      )}

      <View style={styles.header}>
        <View style={styles.avatar}>
          <User size={24} color={colors.primary} />
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.name}>{intervenant.full_name}</Text>
          {intervenant.speciality && (
            <Text style={styles.speciality}>{intervenant.speciality}</Text>
          )}
        </View>

        <View style={styles.statusContainer}>
          {/* Badge de statut actif/inactif */}
          <View style={[
            styles.statusBadge,
            intervenant.is_active ? styles.statusBadgeActive : styles.statusBadgeInactive
          ]}>
            {intervenant.is_active ? (
              <UserCheck size={12} color={colors.success} />
            ) : (
              <UserX size={12} color={colors.error} />
            )}
            <Text style={[
              styles.statusText,
              intervenant.is_active ? styles.statusTextActive : styles.statusTextInactive
            ]}>
              {intervenant.is_active ? 'Actif' : 'Inactif'}
            </Text>
          </View>

          {/* Badge de compte utilisateur */}
          {showAccountStatus && hasAccount && (
            <View style={styles.accountBadge}>
              <Badge size={10} color={colors.primary} />
              <Text style={styles.accountBadgeText}>Compte</Text>
            </View>
          )}
        </View>
      </View>

      {showContact && (
        <View style={styles.contactSection}>
          {intervenant.phone_number ? (
            <View style={styles.contactRow}>
              <Phone size={16} color={colors.textSecondary} />
              <Text style={styles.contactText}>{intervenant.phone_number}</Text>
              <TouchableOpacity
                style={styles.contactButton}
                onPress={() => handleCall(intervenant.phone_number!)}
              >
                <Phone size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.contactRow}>
              <Phone size={16} color={colors.textTertiary} />
              <Text style={[styles.contactText, { color: colors.textTertiary }]}>
                Pas de téléphone
              </Text>
            </View>
          )}

          {intervenant.email ? (
            <View style={styles.contactRow}>
              <Mail size={16} color={colors.textSecondary} />
              <Text style={styles.contactText}>{intervenant.email}</Text>
              <TouchableOpacity
                style={styles.contactButton}
                onPress={() => handleEmail(intervenant.email!)}
              >
                <Mail size={16} color={colors.primary} />
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.contactRow}>
              <Mail size={16} color={colors.textTertiary} />
              <Text style={[styles.contactText, { color: colors.textTertiary }]}>
                Pas d'email
              </Text>
            </View>
          )}

          {!intervenant.phone_number && !intervenant.email && (
            <Text style={styles.noContactText}>
              Aucune information de contact disponible
            </Text>
          )}
        </View>
      )}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity
        style={[
          styles.card,
          !intervenant.is_active && styles.cardInactive,
          style
        ]}
        onPress={onPress}
        activeOpacity={0.7}
      >
        <CardContent />
      </TouchableOpacity>
    );
  }

  return (
    <View
      style={[
        styles.card,
        !intervenant.is_active && styles.cardInactive,
        style
      ]}
    >
      <CardContent />
    </View>
  );
}