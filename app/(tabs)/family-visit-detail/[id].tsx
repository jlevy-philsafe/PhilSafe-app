import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Clock, User, Home, MessageSquare, Calendar } from 'lucide-react-native';
import { useThemeContext } from '@/context/ThemeContext';
import { useFamilyVisits } from '@/hooks/useFamilyVisits';

export default function FamilyVisitDetail() {
  const { id, from } = useLocalSearchParams();
  const { colors } = useThemeContext();
  const { familyVisits, loading } = useFamilyVisits();


  // Fonction de navigation de retour explicite
  const handleGoBack = () => {
    const fromPage = from as string;

    switch (fromPage) {
      case 'calendar':
        router.push('/(tabs)/calendar');
        break;
      case 'home':
        router.push('/(tabs)');
        break;
      case 'history':
        router.push('/(tabs)/history');
        break;
      default:
        // Fallback: essayer router.back() puis home si échec
        if (router.canGoBack()) {
          router.back();
        } else {
          router.push('/(tabs)');
        }
        break;
    }
  };

  // Trouver la venue familiale par ID
  const familyVisit = familyVisits.find(visit => visit.id === id);
  const legacyVisit = familyVisit ? {
    id: familyVisit.id,
    name: familyVisit.visitor_name,
    date: familyVisit.visit_date,
    startTime: familyVisit.start_time.substring(0, 5),
    endTime: familyVisit.end_time ? familyVisit.end_time.substring(0, 5) : undefined,
    type: familyVisit.visit_type,
    notes: familyVisit.notes
  } : null;

  const visitTypeLabels = {
    'visite': 'Visite',
    'repas': 'Repas',
    'appel': 'Appel téléphonique',
    'aide': 'Aide',
    'autre': 'Autre'
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.surface,
      paddingHorizontal: 20,
      paddingVertical: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      padding: 4,
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
    },
    headerRight: {
      width: 32,
    },
    scrollView: {
      flex: 1,
      padding: 20,
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    loadingText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    errorContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 20,
    },
    errorText: {
      fontSize: 16,
      color: colors.error || '#EF4444',
      textAlign: 'center',
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 20,
      marginBottom: 16,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    cardTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 16,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    infoIcon: {
      marginRight: 12,
    },
    infoText: {
      fontSize: 16,
      color: colors.text,
      flex: 1,
    },
    infoLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    typeChip: {
      backgroundColor: '#8B5CF6',
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 6,
      alignSelf: 'flex-start',
    },
    typeText: {
      fontSize: 14,
      fontWeight: '500',
      color: '#FFFFFF',
    },
    notesContainer: {
      backgroundColor: colors.surfaceSecondary || colors.surface,
      borderRadius: 8,
      padding: 12,
      marginTop: 8,
    },
    notesText: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
    },
    noNotesText: {
      fontSize: 14,
      color: colors.textTertiary,
      fontStyle: 'italic',
    },
  });

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Venue familiale</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Chargement des détails...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!legacyVisit) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Venue familiale</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>Venue familiale introuvable</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleGoBack} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Venue familiale</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Informations générales */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Informations générales</Text>
          
          <View style={styles.infoRow}>
            <Calendar size={20} color="#8B5CF6" style={styles.infoIcon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoText}>{formatDate(legacyVisit.date)}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Clock size={20} color="#8B5CF6" style={styles.infoIcon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Horaires</Text>
              <Text style={styles.infoText}>
                {legacyVisit.startTime}
                {legacyVisit.endTime && ` - ${legacyVisit.endTime}`}
              </Text>
            </View>
          </View>

          {legacyVisit.name && (
            <View style={styles.infoRow}>
              <User size={20} color="#8B5CF6" style={styles.infoIcon} />
              <View style={{ flex: 1 }}>
                <Text style={styles.infoLabel}>Visiteur</Text>
                <Text style={styles.infoText}>{legacyVisit.name}</Text>
              </View>
            </View>
          )}

          <View style={styles.infoRow}>
            <Home size={20} color="#8B5CF6" style={styles.infoIcon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.infoLabel}>Type de venue</Text>
              <View style={styles.typeChip}>
                <Text style={styles.typeText}>
                  {visitTypeLabels[legacyVisit.type] || legacyVisit.type}
                </Text>
              </View>
            </View>
          </View>
        </View>

        {/* Notes */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Notes</Text>
          <View style={styles.notesContainer}>
            {legacyVisit.notes ? (
              <Text style={styles.notesText}>{legacyVisit.notes}</Text>
            ) : (
              <Text style={styles.noNotesText}>Aucune note ajoutée</Text>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}