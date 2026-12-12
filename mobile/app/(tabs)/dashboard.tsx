import { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  RefreshControl, Alert, Modal, TextInput, ScrollView, ActivityIndicator,
} from 'react-native';
import { getApplications, createApplication, updateApplication, deleteApplication } from '../../lib/api';
import { JobApplication, ApplicationStatus, STATUS_COLORS } from '../../lib/types';
import { Colors, Spacing, FontSize, Radius } from '../../constants/theme';

const STATUSES: ApplicationStatus[] = [
  'Applied', 'Screening', 'Interview', 'Assessment', 'Offer', 'Rejected', 'Withdrawn',
];

function StatusBadge({ status }: { status: ApplicationStatus }) {
  return (
    <View style={[styles.badge, { backgroundColor: STATUS_COLORS[status] + '30', borderColor: STATUS_COLORS[status] }]}>
      <Text style={[styles.badgeText, { color: STATUS_COLORS[status] }]}>{status}</Text>
    </View>
  );
}

function AppCard({
  item, onEdit, onDelete,
}: {
  item: JobApplication;
  onEdit: (item: JobApplication) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitles}>
          <Text style={styles.company}>{item.company}</Text>
          <Text style={styles.position}>{item.position}</Text>
        </View>
        <StatusBadge status={item.status} />
      </View>
      {item.location && <Text style={styles.meta}>📍 {item.location}</Text>}
      {item.salary_range && <Text style={styles.meta}>💰 {item.salary_range}</Text>}
      <Text style={styles.meta}>📅 {new Date(item.applied_date).toLocaleDateString()}</Text>
      <View style={styles.cardActions}>
        <TouchableOpacity style={styles.editBtn} onPress={() => onEdit(item)}>
          <Text style={styles.editBtnText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(item.id)}>
          <Text style={styles.deleteBtnText}>Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

type FormData = {
  company: string;
  position: string;
  status: ApplicationStatus;
  applied_date: string;
  location: string;
  salary_range: string;
  notes: string;
  job_url: string;
};

const EMPTY_FORM: FormData = {
  company: '', position: '', status: 'Applied',
  applied_date: new Date().toISOString().split('T')[0],
  location: '', salary_range: '', notes: '', job_url: '',
};

export default function DashboardScreen() {
  const [apps, setApps] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [filterStatus, setFilterStatus] = useState<ApplicationStatus | 'All'>('All');

  const loadApps = useCallback(async () => {
    try {
      const data = await getApplications();
      setApps(data);
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadApps(); }, [loadApps]);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalVisible(true);
  };

  const openEdit = (item: JobApplication) => {
    setEditingId(item.id);
    setForm({
      company: item.company,
      position: item.position,
      status: item.status,
      applied_date: item.applied_date,
      location: item.location ?? '',
      salary_range: item.salary_range ?? '',
      notes: item.notes ?? '',
      job_url: item.job_url ?? '',
    });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.company || !form.position) {
      Alert.alert('Error', 'Company and position are required.');
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateApplication(editingId, form);
      } else {
        await createApplication(form);
      }
      setModalVisible(false);
      await loadApps();
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Application', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => {
          try {
            await deleteApplication(id);
            setApps(prev => prev.filter(a => a.id !== id));
          } catch (err: any) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const filtered = filterStatus === 'All' ? apps : apps.filter(a => a.status === filterStatus);

  const stats = {
    total: apps.length,
    active: apps.filter(a => !['Rejected', 'Withdrawn'].includes(a.status)).length,
    offers: apps.filter(a => a.status === 'Offer').length,
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: Colors.primary }]}>{stats.active}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNum, { color: Colors.success }]}>{stats.offers}</Text>
          <Text style={styles.statLabel}>Offers</Text>
        </View>
      </View>

      {/* Filter chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
        {(['All', ...STATUSES] as const).map(s => (
          <TouchableOpacity
            key={s}
            style={[styles.chip, filterStatus === s && styles.chipActive]}
            onPress={() => setFilterStatus(s)}
          >
            <Text style={[styles.chipText, filterStatus === s && styles.chipTextActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* List */}
      <FlatList
        data={filtered}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <AppCard item={item} onEdit={openEdit} onDelete={handleDelete} />
        )}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); loadApps(); }} tintColor={Colors.primary} />}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📋</Text>
            <Text style={styles.emptyText}>No applications yet</Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={openAdd}>
              <Text style={styles.emptyBtnText}>Add your first application</Text>
            </TouchableOpacity>
          </View>
        }
      />

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modal}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{editingId ? 'Edit Application' : 'New Application'}</Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.modalClose}>✕</Text>
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.modalBody} keyboardShouldPersistTaps="handled">
            {(['company', 'position', 'location', 'salary_range', 'applied_date', 'job_url'] as const).map(field => (
              <View key={field}>
                <Text style={styles.label}>{field.replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</Text>
                <TextInput
                  style={styles.input}
                  value={form[field]}
                  onChangeText={v => setForm(f => ({ ...f, [field]: v }))}
                  placeholderTextColor={Colors.textDim}
                  placeholder={field === 'applied_date' ? 'YYYY-MM-DD' : ''}
                />
              </View>
            ))}

            <Text style={styles.label}>Status</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.md }}>
              {STATUSES.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, form.status === s && styles.chipActive, { marginBottom: 0 }]}
                  onPress={() => setForm(f => ({ ...f, status: s }))}
                >
                  <Text style={[styles.chipText, form.status === s && styles.chipTextActive]}>{s}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={form.notes}
              onChangeText={v => setForm(f => ({ ...f, notes: v }))}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              placeholderTextColor={Colors.textDim}
            />

            <TouchableOpacity
              style={[styles.saveBtn, saving && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={saving}
            >
              <Text style={styles.saveBtnText}>{saving ? 'Saving…' : 'Save Application'}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: Colors.background },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: Spacing.lg, paddingTop: 56, backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '800', color: Colors.text },
  addBtn: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingHorizontal: Spacing.md, paddingVertical: Spacing.sm },
  addBtnText: { color: Colors.white, fontWeight: '700', fontSize: FontSize.sm },
  statsRow: { flexDirection: 'row', padding: Spacing.md, gap: Spacing.sm },
  statCard: {
    flex: 1, backgroundColor: Colors.surface, borderRadius: Radius.md,
    padding: Spacing.md, alignItems: 'center', borderWidth: 1, borderColor: Colors.border,
  },
  statNum: { fontSize: FontSize.xxl, fontWeight: '800', color: Colors.text },
  statLabel: { fontSize: FontSize.xs, color: Colors.textMuted, marginTop: 2 },
  filterScroll: { maxHeight: 44 },
  filterRow: { paddingHorizontal: Spacing.md, gap: Spacing.sm, alignItems: 'center' },
  chip: {
    paddingHorizontal: Spacing.md, paddingVertical: 6, borderRadius: Radius.full,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, marginBottom: Spacing.sm,
  },
  chipActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  chipText: { fontSize: FontSize.xs, color: Colors.textMuted, fontWeight: '600' },
  chipTextActive: { color: Colors.white },
  listContent: { padding: Spacing.md, paddingBottom: 100 },
  card: {
    backgroundColor: Colors.surface, borderRadius: Radius.lg, padding: Spacing.md,
    marginBottom: Spacing.sm, borderWidth: 1, borderColor: Colors.border,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: Spacing.sm },
  cardTitles: { flex: 1, marginRight: Spacing.sm },
  company: { fontSize: FontSize.md, fontWeight: '700', color: Colors.text },
  position: { fontSize: FontSize.sm, color: Colors.textMuted, marginTop: 2 },
  badge: { borderRadius: Radius.full, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1 },
  badgeText: { fontSize: FontSize.xs, fontWeight: '700' },
  meta: { fontSize: FontSize.xs, color: Colors.textDim, marginTop: 2 },
  cardActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: Spacing.sm, marginTop: Spacing.sm },
  editBtn: { paddingHorizontal: Spacing.md, paddingVertical: 6, backgroundColor: Colors.primary + '20', borderRadius: Radius.sm },
  editBtnText: { color: Colors.primary, fontSize: FontSize.xs, fontWeight: '600' },
  deleteBtn: { paddingHorizontal: Spacing.md, paddingVertical: 6, backgroundColor: Colors.error + '20', borderRadius: Radius.sm },
  deleteBtnText: { color: Colors.error, fontSize: FontSize.xs, fontWeight: '600' },
  empty: { alignItems: 'center', marginTop: 80 },
  emptyIcon: { fontSize: 48, marginBottom: Spacing.md },
  emptyText: { fontSize: FontSize.lg, color: Colors.textMuted, marginBottom: Spacing.lg },
  emptyBtn: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md },
  emptyBtnText: { color: Colors.white, fontWeight: '700' },
  modal: { flex: 1, backgroundColor: Colors.background },
  modalHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: Spacing.lg, paddingTop: 56, backgroundColor: Colors.surface,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  modalTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.text },
  modalClose: { fontSize: FontSize.lg, color: Colors.textMuted, padding: Spacing.sm },
  modalBody: { padding: Spacing.lg },
  label: { fontSize: FontSize.sm, color: Colors.textMuted, marginBottom: Spacing.xs, fontWeight: '500' },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: Radius.md, padding: Spacing.md, color: Colors.text,
    fontSize: FontSize.md, marginBottom: Spacing.md,
  },
  textarea: { height: 100, marginBottom: Spacing.lg },
  saveBtn: { backgroundColor: Colors.primary, borderRadius: Radius.md, padding: Spacing.md, alignItems: 'center', marginBottom: 60 },
  buttonDisabled: { opacity: 0.6 },
  saveBtnText: { color: Colors.white, fontSize: FontSize.md, fontWeight: '700' },
});
