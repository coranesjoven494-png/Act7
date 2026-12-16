// Activity 7: Persistent Notes App (AsyncStorage)
// Joven V. Coranes | BSIT 3rd Year

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'my_notes';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);

  // READ: load saved notes when the app first mounts
  useEffect(() => {
    const loadNotes = async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved !== null) {
          setNotes(JSON.parse(saved));
        }
      } catch (error) {
        console.log('Failed to load notes:', error);
      } finally {
        setLoading(false);
      }
    };

    loadNotes();
  }, []);

  // Saves the array to storage and keeps state in sync
  const saveNotes = async (newNotes) => {
    setNotes(newNotes);
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newNotes));
    } catch (error) {
      console.log('Failed to save notes:', error);
    }
  };

  // CREATE and UPDATE
  const handleSave = () => {
    if (text.trim() === '') return;

    if (editingId) {
      const updated = notes.map((note) =>
        note.id === editingId ? { ...note, text: text.trim() } : note
      );
      saveNotes(updated);
    } else {
      const newNote = { id: Date.now().toString(), text: text.trim() };
      saveNotes([newNote, ...notes]);
    }

    setText('');
    setEditingId(null);
  };

  const handleEdit = (note) => {
    setText(note.text);
    setEditingId(note.id);
  };

  const handleCancel = () => {
    setText('');
    setEditingId(null);
  };

  // DELETE
  const handleDelete = (id) => {
    saveNotes(notes.filter((note) => note.id !== id));
    if (id === editingId) handleCancel();
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Notes</Text>
      <Text style={styles.subtitle}>By Joven V. Coranes</Text>

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Write a note (e.g. Watch True Beauty)"
          placeholderTextColor="#8FA3BF"
          value={text}
          onChangeText={setText}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleSave}>
          <Text style={styles.buttonText}>{editingId ? 'Update' : 'Add'}</Text>
        </TouchableOpacity>
      </View>

      {editingId && (
        <TouchableOpacity onPress={handleCancel}>
          <Text style={styles.cancelText}>Cancel editing</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={<Text style={styles.empty}>No notes yet.</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.noteText}>{item.text}</Text>
            <TouchableOpacity onPress={() => handleEdit(item)}>
              <Text style={styles.edit}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)}>
              <Text style={styles.delete}>Delete</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D2B52', paddingTop: 50, padding: 16 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0D2B52',
  },
  loadingText: { fontSize: 20, color: '#FF8A00' },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FF8A00',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#FFFFFF',
    textAlign: 'center',
    marginBottom: 14,
  },
  inputRow: { flexDirection: 'row', marginBottom: 10 },
  input: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 10,
    fontSize: 16,
  },
  addButton: {
    backgroundColor: '#FF8A00',
    borderRadius: 8,
    paddingHorizontal: 16,
    justifyContent: 'center',
    marginLeft: 8,
  },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 16 },
  cancelText: { color: '#FFFFFF', textAlign: 'center', marginBottom: 10 },
  empty: { color: '#FFFFFF', textAlign: 'center', marginTop: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  noteText: { flex: 1, fontSize: 16, color: '#0D2B52' },
  edit: { color: '#1E6FD9', fontWeight: 'bold', marginLeft: 12 },
  delete: { color: '#D93025', fontWeight: 'bold', marginLeft: 12 },
});
