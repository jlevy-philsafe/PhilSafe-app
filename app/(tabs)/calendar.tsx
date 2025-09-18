import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Calendar, ChevronLeft, ChevronRight, Clock, User, Plus, Chrome as Home } from 'lucide-react-native';
import { useVisits } from '@/context/VisitContext';
import { router } from 'expo-router';
import AddFamilyVisitModal from '@/components/AddFamilyVisitModal';
import { useThemeContext } from '@/context/ThemeContext';
import { useInterventionsWithDetails } from '@/hooks/useInterventionsWithDetails';
import { useFamilyVisits } from '@/hooks/useFamilyVisits';
import InterventionCard from '@/components/InterventionCard';

export default function CalendarScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const { addFamilyVisit } = useVisits(); // Garde la fonction pour compatibilité
  const { colors } = useThemeContext();
  const { interventions, loading, error, updateInterventionStatus } = useInterventionsWithDetails();
  const { 
    legacyFamilyVisits, 
    loading: familyVisitsLoading, 
    error: familyVisitsError,
    refetch: refetchFamilyVisits
  } = useFamilyVisits();

  // Fonction pour formater une date en string local (évite les décalages UTC)
  const formatDateLocal = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const currentDate = new Date(year, month, day);
      const dateString = formatDateLocal(currentDate);
      
      // Filter interventions for this specific day
      const dayInterventions = interventions.filter(intervention => {
        const interventionDate = formatDateLocal(new Date(intervention.scheduled_start));
        return interventionDate === dateString;
      });
      
      const dayFamilyVisits = legacyFamilyVisits.filter(fv => fv.date === dateString);
      
      days.push({
        day,
        date: currentDate,
        interventions: dayInterventions,
        familyVisits: dayFamilyVisits,
        isToday: currentDate.toDateString() === new Date().toDateString(),
        isSelected: currentDate.toDateString() === selectedDate.toDateString(),
      });
    }
    
    return days;
  };

  const getVisitsForSelectedDate = () => {
    const dateString = formatDateLocal(selectedDate);
    
    // Filter interventions for selected date
    const dayInterventions = interventions.filter(intervention => {
      const interventionDate = formatDateLocal(new Date(intervention.scheduled_start));
      return interventionDate === dateString;
    });
    
    const dayFamilyVisits = legacyFamilyVisits.filter(fv => fv.date === dateString);
    
    return { interventions: dayInterventions, familyVisits: dayFamilyVisits };
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (direction === 'prev') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else {
      newDate.setMonth(newDate.getMonth() + 1);
    }
    setSelectedDate(newDate);
  };

  const handleAddFamilyVisit = async (familyVisit: any) => {
    // Ajouter au context local pour compatibilité
    addFamilyVisit(familyVisit);
    // Rafraîchir les données Supabase
    await refetchFamilyVisits();
  };

  const days = getDaysInMonth(selectedDate);
  const { interventions: selectedDateInterventions, familyVisits: selectedDateFamilyVisits } = getVisitsForSelectedDate();

  const monthNames = [
    'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
    'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'
  ];

  const weekDays = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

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
    calendarHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: colors.surface,
      paddingHorizontal: 20,
      paddingVertical: 16,
    },
    navButton: {
      padding: 8,
    },
    monthYear: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
    },
    weekDaysContainer: {
      flexDirection: 'row',
      backgroundColor: colors.surface,
      paddingHorizontal: 20,
      paddingBottom: 8,
    },
    weekDay: {
      flex: 1,
      textAlign: 'center',
      fontSize: 12,
      fontWeight: '500',
      color: colors.textSecondary,
    },
    calendarGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      backgroundColor: colors.surface,
      paddingHorizontal: 20,
      paddingBottom: 20,
    },
    dayCell: {
      width: '14.28%',
      aspectRatio: 1,
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
    },
    todayCell: {
      backgroundColor: colors.primaryLight,
      borderRadius: 8,
    },
    selectedCell: {
      backgroundColor: colors.primary,
      borderRadius: 8,
    },
    hasVisitsCell: {
      borderWidth: 2,
      borderColor: '#10B981',
      borderRadius: 8,
    },
    dayNumber: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.textSecondary,
    },
    todayText: {
      color: colors.primary,
      fontWeight: '700',
    },
    selectedText: {
      color: '#FFFFFF',
      fontWeight: '700',
    },
    visitIndicator: {
      position: 'absolute',
      bottom: 2,
      right: 2,
      backgroundColor: '#10B981',
      borderRadius: 8,
      minWidth: 16,
      height: 16,
      justifyContent: 'center',
      alignItems: 'center',
    },
    visitCount: {
      fontSize: 10,
      color: '#FFFFFF',
      fontWeight: '600',
    },
    visitsList: {
      flex: 1,
      padding: 16,
    },
    selectedDateTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 16,
      textAlign: 'center',
    },
    visitItem: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    completedVisit: {
      backgroundColor: colors.successLight,
      borderLeftWidth: 4,
      borderLeftColor: '#10B981',
    },
    familyVisit: {
      backgroundColor: '#FAF5FF',
      borderLeftWidth: 4,
      borderLeftColor: '#8B5CF6',
    },
    visitTime: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    visitTimeText: {
      marginLeft: 4,
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },
    completedBadge: {
      marginLeft: 'auto',
      backgroundColor: '#10B981',
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 12,
    },
    completedText: {
      fontSize: 12,
      color: '#FFFFFF',
      fontWeight: '500',
    },
    visitInfo: {
      gap: 8,
    },
    caregiverInfo: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    caregiverText: {
      marginLeft: 4,
      fontSize: 14,
      color: colors.textSecondary,
    },
    familyVisitText: {
      marginLeft: 4,
      fontSize: 14,
      color: '#8B5CF6',
      fontWeight: '500',
    },
    familyNotes: {
      fontSize: 12,
      color: colors.textSecondary,
      fontStyle: 'italic',
      marginTop: 4,
    },
    careTypes: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
    },
    careType: {
      fontSize: 12,
      color: colors.primary,
      backgroundColor: colors.primaryLight,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
    },
    noVisits: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 24,
      alignItems: 'center',
    },
    noVisitsText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
    },
    addButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#8B5CF6',
      margin: 16,
      padding: 16,
      borderRadius: 12,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    addButtonText: {
      marginLeft: 8,
      fontSize: 16,
      fontWeight: '600',
      color: '#FFFFFF',
    },
  });
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.titleContainer}>
          <Calendar size={28} color="#3B82F6" />
          <Text style={[styles.title, { color: colors.text }]}>Calendrier</Text>
        </View>
      </View>

      <View style={[styles.calendarHeader, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => navigateMonth('prev')} style={styles.navButton}>
          <ChevronLeft size={24} color="#3B82F6" />
        </TouchableOpacity>
        
        <Text style={[styles.monthYear, { color: colors.text }]}>
          {monthNames[selectedDate.getMonth()]} {selectedDate.getFullYear()}
        </Text>
        
        <TouchableOpacity onPress={() => navigateMonth('next')} style={styles.navButton}>
          <ChevronRight size={24} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      <View style={[styles.weekDaysContainer, { backgroundColor: colors.surface }]}>
        {weekDays.map((day, index) => (
          <Text key={index} style={[styles.weekDay, { color: colors.textSecondary }]}>{day}</Text>
        ))}
      </View>

      <View style={[styles.calendarGrid, { backgroundColor: colors.surface }]}>
        {days.map((day, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.dayCell,
              day?.isToday && [styles.todayCell, { backgroundColor: colors.primaryLight }],
              day?.isSelected && [styles.selectedCell, { backgroundColor: colors.primary }],
              (day?.interventions.length > 0 || day?.familyVisits?.length > 0) && styles.hasVisitsCell,
            ]}
            onPress={() => day && setSelectedDate(day.date)}
            disabled={!day}
          >
            {day && (
              <>
                <Text style={[
                  styles.dayNumber,
                  { color: colors.textSecondary },
                  day.isToday && [styles.todayText, { color: colors.primary }],
                  day.isSelected && styles.selectedText,
                ]}>
                  {day.day}
                </Text>
                {(day.interventions.length > 0 || day.familyVisits?.length > 0) && (
                  <View style={styles.visitIndicator}>
                    <Text style={styles.visitCount}>
                      {day.interventions.length + (day.familyVisits?.length || 0)}
                    </Text>
                  </View>
                )}
              </>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.visitsList}>
        <Text style={[styles.selectedDateTitle, { color: colors.text }]}>
          {selectedDate.toLocaleDateString('fr-FR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          })}
        </Text>
        
        {loading ? (
          <View style={[styles.noVisits, { backgroundColor: colors.surface }]}>
            <Text style={[styles.noVisitsText, { color: colors.textSecondary }]}>Chargement des interventions...</Text>
          </View>
        ) : error ? (
          <View style={[styles.noVisits, { backgroundColor: colors.surface }]}>
            <Text style={[styles.noVisitsText, { color: colors.error || '#EF4444' }]}>Erreur : {error}</Text>
          </View>
        ) : (selectedDateInterventions.length > 0 || selectedDateFamilyVisits.length > 0) ? (
          <>
            {/* Interventions Supabase */}
            {selectedDateInterventions.map(intervention => (
              <InterventionCard
                key={intervention.id}
                intervention={intervention}
                onStatusUpdate={updateInterventionStatus}
                showIntervenantDetails={true}
                from="calendar"
              />
            ))}
            
            {/* Visites familiales */}
            {selectedDateFamilyVisits.map(familyVisit => (
              <TouchableOpacity 
                key={familyVisit.id} 
                style={[styles.visitItem, styles.familyVisit, { backgroundColor: colors.surface }]}
                onPress={() => router.push(`/(tabs)/family-visit-detail/${familyVisit.id}?from=calendar`)}
              >
                <View style={styles.visitTime}>
                  <Clock size={16} color="#8B5CF6" />
                  <Text style={[styles.visitTimeText, { color: colors.textSecondary }]}>
                    {familyVisit.startTime}
                    {familyVisit.endTime && ` - ${familyVisit.endTime}`}
                  </Text>
                </View>
                
                <View style={styles.visitInfo}>
                  <View style={styles.caregiverInfo}>
                    <Home size={16} color="#8B5CF6" />
                    <Text style={styles.familyVisitText}>
                      Visite familiale{familyVisit.name && ` de ${familyVisit.name}`} • {familyVisit.type}
                    </Text>
                  </View>
                  
                  {familyVisit.notes && (
                    <Text style={[styles.familyNotes, { color: colors.textSecondary }]}>{familyVisit.notes}</Text>
                  )}
                </View>
              </TouchableOpacity>
            ))}
          </>
        ) : (
          <View style={[styles.noVisits, { backgroundColor: colors.surface }]}>
            <Text style={[styles.noVisitsText, { color: colors.textSecondary }]}>Aucune intervention prévue ce jour</Text>
          </View>
        )}
      </ScrollView>
      
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => setModalVisible(true)}
      >
        <Plus size={24} color="#FFFFFF" />
        <Text style={styles.addButtonText}>Ajouter une venue familiale</Text>
      </TouchableOpacity>
      
      <AddFamilyVisitModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onAdd={handleAddFamilyVisit}
        selectedDate={selectedDate}
      />
    </SafeAreaView>
  );
}
