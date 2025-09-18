import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, Clock, User, MapPin, CircleCheck, TriangleAlert as AlertTriangle } from 'lucide-react-native';
import { router } from 'expo-router';
import { useThemeContext } from '@/context/ThemeContext';
import { useInterventionHistoryWithDetails } from '@/hooks/useInterventionsWithDetails';

export default function HistoryScreen() {
  const { colors } = useThemeContext();
  const { interventions, loading, error } = useInterventionHistoryWithDetails();

  // Trier les interventions du plus récent au plus ancien
  const pastInterventions = React.useMemo(() => {
    return [...interventions].sort((a, b) =>
      new Date(b.scheduled_start).getTime() - new Date(a.scheduled_start).getTime()
    );
  }, [interventions]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatTime = (datetime: string) => {
    return new Date(datetime).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimeRange = (start: string, end: string) => {
    return `${formatTime(start)} - ${formatTime(end)}`;
  };

  const handleInterventionPress = (interventionId: string) => {
    router.push(`/(tabs)/intervention-detail/${interventionId}?from=history`);
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'done':
        return {
          icon: <CircleCheck size={16} color="#10B981" />,
          text: 'Terminée',
          color: '#10B981',
          bgColor: '#D1FAE5',
        };
      case 'missed':
        return {
          icon: <AlertTriangle size={16} color="#EF4444" />,
          text: 'Manquée',
          color: '#EF4444',
          bgColor: '#FEE2E2',
        };
      default:
        return {
          icon: <CircleCheck size={16} color="#10B981" />,
          text: 'Terminée',
          color: '#10B981',
          bgColor: '#D1FAE5',
        };
    }
  };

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
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: colors.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    scrollView: {
      flex: 1,
    },
    section: {
      padding: 16,
    },
    visitCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    visitHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: 12,
    },
    visitDate: {
      fontSize: 14,
      color: colors.textSecondary,
      fontWeight: '500',
    },
    visitStatus: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 6,
      gap: 4,
    },
    statusText: {
      fontSize: 12,
      fontWeight: '600',
    },
    completedStatus: {
      backgroundColor: colors.success + '20',
      color: colors.success,
    },
    visitInfo: {
      gap: 8,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    infoText: {
      fontSize: 14,
      color: colors.text,
      flex: 1,
    },
    emptyState: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 24,
      alignItems: 'center',
      margin: 16,
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    notesText: {
      fontSize: 14,
      color: colors.textTertiary,
      fontStyle: 'italic',
      marginLeft: 24,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Historique</Text>
        <Text style={styles.subtitle}>
          {pastInterventions.length} intervention{pastInterventions.length > 1 ? 's' : ''} effectuée{pastInterventions.length > 1 ? 's' : ''}
        </Text>
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          {loading ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyText}>Chargement de l'historique...</Text>
            </View>
          ) : error ? (
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.error }]}>
                Erreur lors du chargement de l'historique
              </Text>
            </View>
          ) : pastInterventions.length > 0 ? (
            pastInterventions.map(intervention => {
              const statusInfo = getStatusInfo(intervention.status);

              return (
                <TouchableOpacity
                  key={intervention.id}
                  style={styles.visitCard}
                  onPress={() => handleInterventionPress(intervention.id)}
                >
                  <View style={styles.visitHeader}>
                    <Text style={styles.visitDate}>
                      {formatDate(intervention.scheduled_start)}
                    </Text>
                    <View style={[styles.visitStatus, { backgroundColor: statusInfo.bgColor }]}>
                      {statusInfo.icon}
                      <Text style={[styles.statusText, { color: statusInfo.color }]}>
                        {statusInfo.text}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.visitInfo}>
                    <View style={styles.infoRow}>
                      <Clock size={16} color={colors.textSecondary} />
                      <Text style={styles.infoText}>
                        {formatTimeRange(intervention.scheduled_start, intervention.scheduled_end)}
                      </Text>
                    </View>

                    <View style={styles.infoRow}>
                      <User size={16} color={colors.textSecondary} />
                      <Text style={styles.infoText}>
                        {intervention.intervenant_name}
                        {intervention.intervenant_speciality && ` - ${intervention.intervenant_speciality}`}
                      </Text>
                    </View>

                    <View style={styles.infoRow}>
                      <MapPin size={16} color={colors.textSecondary} />
                      <Text style={styles.infoText}>
                        {intervention.patient_name}
                      </Text>
                    </View>

                    {intervention.notes && intervention.notes.length > 0 && (
                      <View style={styles.infoRow}>
                        <Text style={styles.notesText}>
                          {intervention.notes.join(', ')}
                        </Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          ) : (
            <View style={styles.emptyState}>
              <Calendar size={48} color={colors.textTertiary} />
              <Text style={styles.emptyText}>
                Aucune intervention dans l'historique
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}