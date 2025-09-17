import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ArrowLeft, Clock, User, MapPin, Play, Square, SquareCheck as CheckSquare, MessageSquare, CircleCheck, TriangleAlert as AlertTriangle, Circle, Phone } from 'lucide-react-native';
import { useThemeContext } from '@/context/ThemeContext';
import { useInterventionDetail } from '@/hooks/useInterventionDetail';

export default function InterventionDetail() {
  const { id } = useLocalSearchParams();
  const { colors } = useThemeContext();
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [showCheckout, setShowCheckout] = useState(false);

  const {
    intervention,
    loading,
    error,
    updateInterventionStatus
  } = useInterventionDetail(id as string);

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
      padding: 16,
    },
    statusCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statusBadge: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      alignSelf: 'flex-start',
      marginBottom: 12,
    },
    statusText: {
      marginLeft: 6,
      fontSize: 14,
      fontWeight: '600',
    },
    timeContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    timeText: {
      marginLeft: 8,
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 12,
    },
    infoRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    infoText: {
      marginLeft: 8,
      fontSize: 14,
      color: colors.text,
      flex: 1,
    },
    intervenantName: {
      marginLeft: 8,
      fontSize: 18,
      fontWeight: '700',
      color: colors.primary,
      flex: 1,
    },
    phoneButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 4,
    },
    phoneText: {
      marginLeft: 8,
      fontSize: 14,
      color: colors.primary,
      textDecorationLine: 'underline',
      flex: 1,
    },
    taskContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginTop: 4,
    },
    taskTag: {
      backgroundColor: colors.primaryLight,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 4,
      flexDirection: 'row',
      alignItems: 'center',
    },
    taskTagCompleted: {
      backgroundColor: '#10B981' + '20',
    },
    taskText: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: '500',
      marginLeft: 6,
    },
    taskTextCompleted: {
      color: '#10B981',
      textDecorationLine: 'line-through',
      opacity: 0.7,
    },
    infoLabel: {
      fontSize: 12,
      color: colors.textSecondary,
      marginBottom: 4,
    },
    taskItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 8,
      paddingHorizontal: 12,
      backgroundColor: colors.background,
      borderRadius: 8,
      marginBottom: 8,
    },
    taskText: {
      marginLeft: 12,
      fontSize: 14,
      color: colors.text,
      flex: 1,
    },
    completedTask: {
      opacity: 0.6,
    },
    notesInput: {
      backgroundColor: colors.background,
      borderRadius: 8,
      padding: 12,
      minHeight: 80,
      textAlignVertical: 'top',
      fontSize: 14,
      color: colors.text,
      borderWidth: 1,
      borderColor: colors.border,
    },
    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 16,
      borderRadius: 12,
      marginTop: 16,
    },
    actionButtonText: {
      marginLeft: 8,
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      fontSize: 16,
      color: colors.textSecondary,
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
      marginBottom: 16,
    },
    retryButton: {
      backgroundColor: colors.primary,
      paddingHorizontal: 20,
      paddingVertical: 12,
      borderRadius: 8,
    },
    retryButtonText: {
      color: '#FFFFFF',
      fontSize: 14,
      fontWeight: '600',
    },
  });

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'done':
        return {
          icon: <CircleCheck size={16} color="#10B981" />,
          text: 'Terminée',
          color: '#10B981',
          bgColor: '#D1FAE5',
        };
      case 'planned':
        return {
          icon: <Circle size={16} color="#6B7280" />,
          text: 'Prévue',
          color: '#6B7280',
          bgColor: '#F3F4F6',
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
          icon: <Circle size={16} color="#6B7280" />,
          text: 'Inconnue',
          color: '#6B7280',
          bgColor: '#F3F4F6',
        };
    }
  };

  const formatTime = (datetime: string) => {
    return new Date(datetime).toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const toggleTask = (task: string) => {
    setCompletedTasks(prev =>
      prev.includes(task)
        ? prev.filter(t => t !== task)
        : [...prev, task]
    );
  };

  const handleStartIntervention = async () => {
    if (!intervention) return;

    const success = await updateInterventionStatus('planned');
    if (success) {
      Alert.alert('Intervention commencée', 'Vous avez commencé l\'intervention.');
    }
  };

  const handleCompleteIntervention = async () => {
    if (!intervention) return;

    if (completedTasks.length === 0 && intervention.notes.length > 0) {
      Alert.alert('Attention', 'Veuillez cocher au moins une tâche effectuée.');
      return;
    }

    const success = await updateInterventionStatus('done');
    if (success) {
      Alert.alert('Intervention terminée', 'L\'intervention a été marquée comme terminée.');
      router.back();
    }
  };

  const handleCallIntervenant = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`);
  };

  const handleMarkMissed = async () => {
    if (!intervention) return;

    Alert.alert(
      'Marquer comme manquée',
      'Êtes-vous sûr de vouloir marquer cette intervention comme manquée ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          style: 'destructive',
          onPress: async () => {
            const success = await updateInterventionStatus('missed');
            if (success) {
              Alert.alert('Intervention manquée', 'L\'intervention a été marquée comme manquée.');
              router.back();
            }
          }
        }
      ]
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Détail de l'intervention</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !intervention) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Détail de l'intervention</Text>
          <View style={styles.headerRight} />
        </View>
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error || 'Intervention introuvable'}</Text>
          <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={() => router.back()}>
            <Text style={styles.retryButtonText}>Retour</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const statusInfo = getStatusInfo(intervention.status);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Détail de l'intervention</Text>
        <View style={styles.headerRight} />
      </View>

      <ScrollView style={styles.scrollView}>
        {/* Statut de l'intervention */}
        <View style={[styles.statusCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.statusBadge, { backgroundColor: statusInfo.bgColor }]}>
            {statusInfo.icon}
            <Text style={[styles.statusText, { color: statusInfo.color }]}>
              {statusInfo.text}
            </Text>
          </View>

          <View style={styles.timeContainer}>
            <Clock size={16} color={colors.textSecondary} />
            <Text style={styles.timeText}>
              {formatTime(intervention.scheduled_start)} - {formatTime(intervention.scheduled_end)}
            </Text>
          </View>

          <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
            {formatDate(intervention.scheduled_start)}
          </Text>
        </View>

        {/* Informations intervenant */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Intervenant</Text>
          <View style={styles.infoRow}>
            <User size={16} color={colors.textSecondary} />
            <Text style={[styles.intervenantName, { color: colors.primary }]}>
              {intervention.intervenant_name}
            </Text>
          </View>
          {intervention.intervenant_speciality && (
            <View style={styles.infoRow}>
              <Square size={16} color={colors.textSecondary} />
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                {intervention.intervenant_speciality}
              </Text>
            </View>
          )}
          {intervention.intervenant_phone && (
            <TouchableOpacity
              style={styles.phoneButton}
              onPress={() => handleCallIntervenant(intervention.intervenant_phone!)}
            >
              <Phone size={16} color={colors.primary} />
              <Text style={[styles.phoneText, { color: colors.primary }]}>
                {intervention.intervenant_phone}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Informations patient */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Patient</Text>
          <View style={styles.infoRow}>
            <User size={16} color={colors.primary} />
            <Text style={[styles.infoText, { color: colors.text }]}>
              {intervention.patient_name}
            </Text>
          </View>
          {intervention.patient_address && (
            <View style={styles.infoRow}>
              <MapPin size={16} color={colors.textSecondary} />
              <Text style={[styles.infoText, { color: colors.textSecondary }]}>
                {intervention.patient_address}
              </Text>
            </View>
          )}
        </View>

        {/* Tâches / Notes */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Tâches à effectuer</Text>
          {intervention.notes && intervention.notes.length > 0 ? (
            <View style={styles.taskContainer}>
              {intervention.notes.map((task, index) => {
                const isCompleted = completedTasks.includes(task);
                return (
                  <TouchableOpacity
                    key={index}
                    style={[
                      styles.taskTag,
                      isCompleted && styles.taskTagCompleted
                    ]}
                    onPress={() => toggleTask(task)}
                  >
                    {isCompleted ? (
                      <CheckSquare size={14} color="#10B981" />
                    ) : (
                      <Square size={14} color={colors.primary} />
                    )}
                    <Text style={[
                      styles.taskText,
                      isCompleted && styles.taskTextCompleted
                    ]}>
                      {task}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ) : (
            <View style={styles.infoRow}>
              <Square size={16} color={colors.textSecondary} />
              <Text style={[styles.infoText, { color: colors.textSecondary, fontStyle: 'italic' }]}>
                Aucune tâche définie pour cette intervention
              </Text>
            </View>
          )}
        </View>

        {/* Actions selon le statut - Actions complètes pour les intervenants */}
        {intervention.status === 'planned' && (
          <View>
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#10B981' }]}
              onPress={handleCompleteIntervention}
            >
              <CircleCheck size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Marquer comme terminée</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: '#EF4444' }]}
              onPress={handleMarkMissed}
            >
              <AlertTriangle size={20} color="#FFFFFF" />
              <Text style={styles.actionButtonText}>Marquer comme manquée</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}