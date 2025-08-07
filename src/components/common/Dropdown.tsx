// src/components/common/Dropdown.tsx - FIXED version
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Modal, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../../styles/globalStyles';
import { COLORS } from '../../constants/colors';

export interface DropdownOption {
  label: string;
  value: string | number;
}

interface DropdownProps {
  label: string;
  value: string | number | null;
  options: DropdownOption[];
  onSelect: (value: string | number) => void;
  placeholder?: string;
  allowCustom?: boolean;
  customLabel?: string;
}

const Dropdown: React.FC<DropdownProps> = ({
  label,
  value,
  options,
  onSelect,
  placeholder = "Chọn...",
  allowCustom = false,
  customLabel = "Tự tạo"
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [customValue, setCustomValue] = useState('');

  const selectedOption = options.find(option => option.value === value);
  const isCustomValue = !selectedOption && value !== null;

  const handleSelect = (selectedValue: string | number) => {
    onSelect(selectedValue);
    setIsOpen(false);
  };

  const handleCustomInput = () => {
    setIsOpen(false);
    setShowCustomInput(true);
  };

  const handleCustomSubmit = () => {
    const numValue = parseInt(customValue, 10);
    if (!isNaN(numValue) && numValue > 0) {
      onSelect(numValue);
      setShowCustomInput(false);
      setCustomValue('');
    }
  };

  const handleCustomCancel = () => {
    setShowCustomInput(false);
    setCustomValue('');
  };

  const getDisplayValue = () => {
    if (selectedOption) {
      return selectedOption.label;
    } else if (isCustomValue) {
      return `${value} Hz`;
    } else {
      return placeholder;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={globalStyles.text}>{label}:</Text>
      
      <TouchableOpacity
        style={styles.dropdownButton}
        onPress={() => setIsOpen(!isOpen)}
      >
        <Text style={[
          globalStyles.text,
          (selectedOption || isCustomValue) ? styles.selectedText : styles.placeholderText
        ]}>
          {getDisplayValue()}
        </Text>
        <Ionicons 
          name={isOpen ? "chevron-up" : "chevron-down"} 
          size={20} 
          color={COLORS.textSecondary} 
        />
      </TouchableOpacity>

      {/* FIXED: Use Modal with proper zIndex and safe area */}
      <Modal
        visible={isOpen}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsOpen(false)}
        >
          <View style={styles.dropdownMenu}>
            <ScrollView 
              style={styles.scrollView}
              showsVerticalScrollIndicator={false}
              nestedScrollEnabled={true}
            >
              {options.map((option, index) => (
                <TouchableOpacity
                  key={`${option.value}_${index}`}
                  style={[
                    styles.dropdownOption,
                    option.value === value && styles.selectedOption,
                    index === options.length - 1 && !allowCustom && styles.lastOption
                  ]}
                  onPress={() => handleSelect(option.value)}
                >
                  <Text style={[
                    styles.optionText,
                    option.value === value && styles.selectedOptionText
                  ]}>
                    {option.label}
                  </Text>
                  {option.value === value && (
                    <Ionicons name="checkmark" size={16} color={COLORS.primary} />
                  )}
                </TouchableOpacity>
              ))}
              
              {allowCustom && (
                <TouchableOpacity
                  style={[styles.dropdownOption, styles.customOption, styles.lastOption]}
                  onPress={handleCustomInput}
                >
                  <View style={styles.customOptionContent}>
                    <Ionicons name="add-circle-outline" size={16} color={COLORS.primary} />
                    <Text style={styles.customOptionText}>{customLabel}</Text>
                  </View>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>
        </TouchableOpacity>
      </Modal>

      {/* Custom Input Modal */}
      <Modal
        visible={showCustomInput}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCustomCancel}
      >
        <View style={styles.customModalOverlay}>
          <View style={styles.customInputModal}>
            <Text style={styles.modalTitle}>Nhập tần số tùy chỉnh</Text>
            
            <View style={styles.inputContainer}>
              <TextInput
                style={styles.customInput}
                value={customValue}
                onChangeText={setCustomValue}
                placeholder="Ví dụ: 2500"
                keyboardType="numeric"
                autoFocus
                placeholderTextColor={COLORS.textSecondary}
              />
              <Text style={styles.unitLabel}>Hz</Text>
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={handleCustomCancel}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.modalButton, styles.submitButton]}
                onPress={handleCustomSubmit}
              >
                <Text style={styles.submitButtonText}>Xác nhận</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    minHeight: 44,
    marginTop: 8,
  },
  selectedText: {
    color: COLORS.text,
    fontSize: 16,
  },
  placeholderText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  // FIXED: Proper modal overlay with safe positioning
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  dropdownMenu: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    minWidth: 280,
    maxWidth: 350,
    maxHeight: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 12,
    // FIXED: Proper z-index for modal content
    zIndex: 9999,
  },
  scrollView: {
    maxHeight: 400,
  },
  dropdownOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border + '30',
    backgroundColor: COLORS.surface,
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  selectedOption: {
    backgroundColor: COLORS.primary + '15',
  },
  optionText: {
    fontSize: 16,
    color: COLORS.text,
    flex: 1,
  },
  selectedOptionText: {
    color: COLORS.primary,
    fontWeight: '600',
  },
  customOption: {
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  customOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  customOptionText: {
    color: COLORS.primary,
    fontWeight: '500',
    marginLeft: 8,
    fontSize: 16,
  },
  customModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10000,
  },
  customInputModal: {
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    padding: 20,
    width: '80%',
    maxWidth: 300,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 15,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  customInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: COLORS.text,
    backgroundColor: COLORS.background,
  },
  unitLabel: {
    marginLeft: 8,
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
  },
  cancelButtonText: {
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  submitButtonText: {
    color: COLORS.surface,
    fontWeight: '600',
  },
});

export default Dropdown;