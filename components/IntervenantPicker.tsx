import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert
} from 'react-native';
import {
  Search,
  ChevronDown,
  User,
  X,
  Filter,
  Users,
  UserCheck
} from 'lucide-react-native';
import { useThemeContext } from '@/context/ThemeContext';
import { useIntervenants, useSpecialities } from '@/hooks/useIntervenants';
import { Intervenant } from '@/services/supabaseService';

interface IntervenantPickerProps {
  selectedIntervenantId?: string;
  onSelect: (intervenant: Intervenant) => void;
  onClear?: () => void;
  filterBySpeciality?: string;
  placeholder?: string;
  disabled?: boolean;
  style?: any;
}

export default function IntervenantPicker({
  selectedIntervenantId,
  onSelect,
  onClear,
  filterBySpeciality,
  placeholder = "Sélectionner un intervenant",
  disabled = false,
  style
}: IntervenantPickerProps) {
  const { colors } = useThemeContext();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSpeciality, setSelectedSpeciality] = useState<string | undefined>(filterBySpeciality);

  // Hooks pour récupérer les données
  const { intervenants, loading: intervenantsLoading } = useIntervenants({
    speciality: selectedSpeciality
  });
  const { specialities } = useSpecialities();

  // Intervenant sélectionné
  const selectedIntervenant = useMemo(() => {
    if (!selectedIntervenantId) return null;
    return intervenants.find(i => i.id === selectedIntervenantId) || null;
  }, [selectedIntervenantId, intervenants]);

  // Filtrage des intervenants
  const filteredIntervenants = useMemo(() => {
    let filtered = intervenants.filter(intervenant => intervenant.is_active);

    // Filtrer par recherche
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(intervenant =>
        intervenant.full_name.toLowerCase().includes(query) ||
        (intervenant.speciality && intervenant.speciality.toLowerCase().includes(query)) ||
        (intervenant.phone_number && intervenant.phone_number.includes(query))
      );
    }

    return filtered.sort((a, b) => a.full_name.localeCompare(b.full_name));
  }, [intervenants, searchQuery]);

  const handleSelect = (intervenant: Intervenant) => {
    onSelect(intervenant);
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClear = () => {
    if (onClear) {
      onClear();
    }
    setIsOpen(false);
    setSearchQuery('');
  };

  const handleClose = () => {
    setIsOpen(false);
    setSearchQuery('');
  };

  const styles = StyleSheet.create({
    container: {
      position: 'relative',
    },
    trigger: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 12,
      minHeight: 48,
    },
    triggerDisabled: {
      backgroundColor: colors.background,
      opacity: 0.6,
    },
    triggerContent: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
    },
    avatar: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 8,
    },
    triggerText: {
      fontSize: 16,
      color: colors.text,
      flex: 1,
    },
    triggerTextSelected: {
      fontWeight: '500',
    },
    triggerTextPlaceholder: {
      color: colors.textSecondary,
    },
    triggerSpeciality: {
      fontSize: 12,
      color: colors.textSecondary,
      marginTop: 2,
    },
    chevron: {
      marginLeft: 8,
    },
    clearButton: {
      padding: 4,
      marginLeft: 8,
    },
    modal: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      justifyContent: 'flex-end',
    },
    modalContent: {
      backgroundColor: colors.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      maxHeight: '80%',
      paddingTop: 20,
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.text,
    },
    closeButton: {
      padding: 8,
    },
    searchContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: 8,
      margin: 16,
      paddingHorizontal: 12,
    },
    searchInput: {
      flex: 1,
      paddingVertical: 12,
      fontSize: 16,
      color: colors.text,
      marginLeft: 8,
    },
    filtersContainer: {
      paddingHorizontal: 16,
      marginBottom: 8,
    },
    filtersRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    filterButton: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 6,
      marginRight: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    filterButtonActive: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    filterText: {
      fontSize: 14,
      color: colors.textSecondary,
      marginLeft: 4,
    },
    filterTextActive: {
      color: colors.primary,
      fontWeight: '500',
    },
    list: {
      flex: 1,
    },
    listContent: {
      padding: 16,
    },
    intervenantItem: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 16,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    intervenantItemSelected: {
      backgroundColor: colors.primaryLight,
      borderColor: colors.primary,
    },
    intervenantAvatar: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primaryLight,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    intervenantInfo: {
      flex: 1,
    },
    intervenantName: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.text,
      marginBottom: 2,
    },
    intervenantSpeciality: {
      fontSize: 14,
      color: colors.textSecondary,
    },
    intervenantPhone: {
      fontSize: 12,
      color: colors.textTertiary,
      marginTop: 2,
    },
    emptyContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 40,
    },
    emptyText: {
      fontSize: 16,
      color: colors.textSecondary,
      textAlign: 'center',
      marginTop: 8,
    },
    loadingContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 20,
    },
    resultCount: {
      fontSize: 12,
      color: colors.textSecondary,
      textAlign: 'center',
      marginBottom: 8,
    },
  });

  const renderIntervenantItem = ({ item }: { item: Intervenant }) => (
    <TouchableOpacity
      style={[
        styles.intervenantItem,
        selectedIntervenantId === item.id && styles.intervenantItemSelected
      ]}
      onPress={() => handleSelect(item)}
    >
      <View style={styles.intervenantAvatar}>
        <User size={20} color={colors.primary} />
      </View>

      <View style={styles.intervenantInfo}>
        <Text style={styles.intervenantName}>{item.full_name}</Text>
        {item.speciality && (
          <Text style={styles.intervenantSpeciality}>{item.speciality}</Text>
        )}
        {item.phone_number && (
          <Text style={styles.intervenantPhone}>{item.phone_number}</Text>
        )}
      </View>

      {selectedIntervenantId === item.id && (
        <UserCheck size={20} color={colors.primary} />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={[styles.trigger, disabled && styles.triggerDisabled]}
        onPress={() => !disabled && setIsOpen(true)}
        disabled={disabled}
      >
        <View style={styles.triggerContent}>
          {selectedIntervenant ? (
            <>
              <View style={styles.avatar}>
                <User size={16} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.triggerText, styles.triggerTextSelected]}>
                  {selectedIntervenant.full_name}
                </Text>
                {selectedIntervenant.speciality && (
                  <Text style={styles.triggerSpeciality}>
                    {selectedIntervenant.speciality}
                  </Text>
                )}
              </View>
            </>
          ) : (
            <>
              <View style={styles.avatar}>
                <Users size={16} color={colors.textSecondary} />
              </View>
              <Text style={[styles.triggerText, styles.triggerTextPlaceholder]}>
                {placeholder}
              </Text>
            </>
          )}
        </View>

        {selectedIntervenant && onClear && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClear}
          >
            <X size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        )}

        <ChevronDown
          size={20}
          color={colors.textSecondary}
          style={styles.chevron}
        />
      </TouchableOpacity>

      <Modal
        visible={isOpen}
        transparent
        animationType="slide"
        onRequestClose={handleClose}
      >
        <TouchableOpacity
          style={styles.modal}
          activeOpacity={1}
          onPress={handleClose}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Choisir un intervenant</Text>
              <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
                <X size={24} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.searchContainer}>
              <Search size={20} color={colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Rechercher par nom, spécialité..."
                placeholderTextColor={colors.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoCapitalize="none"
              />
            </View>

            {/* Filtres par spécialité */}
            {specialities.length > 0 && (
              <View style={styles.filtersContainer}>
                <View style={styles.filtersRow}>
                  <TouchableOpacity
                    style={[
                      styles.filterButton,
                      !selectedSpeciality && styles.filterButtonActive
                    ]}
                    onPress={() => setSelectedSpeciality(undefined)}
                  >
                    <Filter size={12} color={!selectedSpeciality ? colors.primary : colors.textSecondary} />
                    <Text style={[
                      styles.filterText,
                      !selectedSpeciality && styles.filterTextActive
                    ]}>
                      Tous
                    </Text>
                  </TouchableOpacity>

                  {specialities.map((speciality) => (
                    <TouchableOpacity
                      key={speciality}
                      style={[
                        styles.filterButton,
                        selectedSpeciality === speciality && styles.filterButtonActive
                      ]}
                      onPress={() => setSelectedSpeciality(
                        selectedSpeciality === speciality ? undefined : speciality
                      )}
                    >
                      <Filter size={12} color={
                        selectedSpeciality === speciality ? colors.primary : colors.textSecondary
                      } />
                      <Text style={[
                        styles.filterText,
                        selectedSpeciality === speciality && styles.filterTextActive
                      ]}>
                        {speciality}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            {/* Résultats */}
            {intervenantsLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={colors.primary} />
                <Text style={styles.emptyText}>Chargement des intervenants...</Text>
              </View>
            ) : filteredIntervenants.length > 0 ? (
              <>
                <Text style={styles.resultCount}>
                  {filteredIntervenants.length} intervenant{filteredIntervenants.length > 1 ? 's' : ''} trouvé{filteredIntervenants.length > 1 ? 's' : ''}
                </Text>
                <FlatList
                  style={styles.list}
                  contentContainerStyle={styles.listContent}
                  data={filteredIntervenants}
                  renderItem={renderIntervenantItem}
                  keyExtractor={(item) => item.id}
                  showsVerticalScrollIndicator={false}
                />
              </>
            ) : (
              <View style={styles.emptyContainer}>
                <Users size={48} color={colors.textTertiary} />
                <Text style={styles.emptyText}>
                  {searchQuery.trim()
                    ? "Aucun intervenant trouvé pour cette recherche"
                    : "Aucun intervenant disponible"
                  }
                </Text>
              </View>
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}