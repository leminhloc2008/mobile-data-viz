import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { globalStyles } from '../../styles/globalStyles';
import { COLORS } from '../../constants/colors';

interface AddFunctionButtonProps {
  onPress: () => void;
}

const AddFunctionButton: React.FC<AddFunctionButtonProps> = ({ onPress }) => {
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.button} onPress={onPress}>
        <Ionicons name="add" size={40} color={COLORS.surface} />
      </TouchableOpacity>
      <Text style={styles.buttonText}>
        Thêm khối chức năng
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 40,
  },
  button: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  buttonText: {
    ...globalStyles.text,
    marginTop: 12,
    textAlign: 'center',
    fontWeight: '500',
  },
});

export default AddFunctionButton;