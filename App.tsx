import React, { useState } from 'react';
import { View, Text, TextInput, Pressable, FlatList, StyleSheet } from 'react-native';

type Categorie = 'Cours' | 'Transport' | 'Vie';

type Depense = {
  id: number;
  libelle: string;
  montant: number;
  categorie: Categorie;
  validee: boolean;
};

type Filtre = 'Toutes' | 'En attente';

const BUDGET = 200;
const CATEGORIES: Categorie[] = ['Cours', 'Transport', 'Vie'];

export default function App() {
  const [depenses, setDepenses] = useState<Depense[]>([
    { id: 1, libelle: 'Cahier', montant: 35, categorie: 'Cours', validee: true },
    { id: 2, libelle: 'Transport', montant: 20, categorie: 'Transport', validee: false },
    { id: 3, libelle: 'Livre', montant: 120, categorie: 'Cours', validee: true },
    { id: 4, libelle: 'Café', montant: 15, categorie: 'Vie', validee: false },
  ]);

  const [libelle, setLibelle] = useState('');
  const [montant, setMontant] = useState('');
  const [categorie, setCategorie] = useState<Categorie>('Cours');
  const [idEnCours, setIdEnCours] = useState<number | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('Toutes');
  const [message, setMessage] = useState('');

  // ===== Statistiques : toujours sur TOUTES les dépenses =====
  const total = depenses.reduce((s, d) => s + d.montant, 0);
  const valide = depenses.filter((d) => d.validee).reduce((s, d) => s + d.montant, 0);
  const enAttente = total - valide;
  const reste = BUDGET - total;

  // ===== Liste visible : dépend du filtre seulement =====
  const visibles = filtre === 'En attente'
    ? depenses.filter((d) => !d.validee)
    : depenses;

  function reinitialiserFormulaire() {
    setLibelle('');
    setMontant('');
    setCategorie('Cours');
    setIdEnCours(null);
  }

  function validerSaisie(): number | null {
    const lib = libelle.trim();
    if (lib.length === 0) {
      setMessage('Saisissez un libellé.');
      return null;
    }
    if (montant.trim() === '') {
      setMessage('Saisissez un montant.');
      return null;
    }

    const texteOriginal = montant.trim();

    // Ila fih virgule w no9ta bjouj -> erreur
    if (texteOriginal.includes(',') && texteOriginal.includes('.')) {
      setMessage('Utilisez soit , soit . , pas les deux.');
      return null;
    }

    // N-choufo ch7al mn ra9m mor virgule / no9ta f l-texte l-asli
    let dec = '';
    if (texteOriginal.includes(',')) dec = texteOriginal.split(',')[1] || '';
    else if (texteOriginal.includes('.')) dec = texteOriginal.split('.')[1] || '';

    if (dec.length > 2) {
      setMessage('Maximum 2 chiffres après la virgule (ex : 12,5).');
      return null;
    }

    const valeur = Number(texteOriginal.replace(',', '.'));
    if (isNaN(valeur) || valeur <= 0) {
      setMessage('Montant invalide : il doit être un nombre supérieur à 0.');
      return null;
    }
    return valeur;
  }

  function ajouterOuEnregistrer() {
    const valeur = validerSaisie();
    if (valeur === null) return;

    const lib = libelle.trim();

    if (idEnCours !== null) {
      // MODE MODIFICATION : on garde le même id
      setDepenses((avant) =>
        avant.map((d) =>
          d.id === idEnCours
            ? { ...d, libelle: lib, montant: valeur, categorie }
            : d
        )
      );
      setMessage('Dépense modifiée.');
    } else {
      // MODE AJOUT : nouvel id unique
      setDepenses((avant) => {
        const id = avant.reduce((max, d) => Math.max(max, d.id), 0) + 1;
        return [...avant, { id, libelle: lib, montant: valeur, categorie, validee: false }];
      });
      setMessage('Dépense ajoutée.');
    }
    reinitialiserFormulaire();
  }

  function commencerModification(d: Depense) {
    setLibelle(d.libelle);
    setMontant(String(d.montant));
    setCategorie(d.categorie);
    setIdEnCours(d.id);
    setMessage('');
  }

  function annulerModification() {
    reinitialiserFormulaire();
    setMessage('Modification annulée.');
  }

  function changerStatut(id: number) {
    setDepenses((avant) =>
      avant.map((d) => (d.id === id ? { ...d, validee: !d.validee } : d))
    );
    setMessage('Statut mis à jour.');
  }

  function supprimer(id: number) {
    setDepenses((avant) => avant.filter((d) => d.id !== id));
    if (idEnCours === id) {
      reinitialiserFormulaire();
    }
    setMessage('Dépense supprimée.');
  }

  return (
    <View style={styles.container}>
      <Text style={styles.titre}>CampusBudget</Text>
      <Text style={styles.sousTitre}>Mes dépenses étudiantes</Text>

      {/* ===== STATISTIQUES ===== */}
      <View style={styles.stats}>
        <Text>Total : {total} MAD</Text>
        <Text>Validé : {valide} MAD | En attente : {enAttente} MAD</Text>
        <Text>{depenses.length} dépense(s)</Text>
        {reste >= 0 ? (
          <Text style={styles.vert}>Budget restant : {reste} MAD</Text>
        ) : (
          <Text style={styles.rouge}>Budget dépassé de {-reste} MAD</Text>
        )}
      </View>

      {/* ===== FORMULAIRE ===== */}
      <TextInput
        style={styles.input}
        value={libelle}
        onChangeText={setLibelle}
        placeholder="Libellé : ex. Photocopies"
      />
      <TextInput
        style={styles.input}
        value={montant}
        onChangeText={setMontant}
        placeholder="Montant : ex. 30"
        keyboardType="default"
      />

      <View style={styles.row}>
        {CATEGORIES.map((c) => (
          <Pressable
            key={c}
            onPress={() => setCategorie(c)}
            style={[styles.catBtn, categorie === c && styles.catActive]}
          >
            <Text>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.btnAjouter} onPress={ajouterOuEnregistrer}>
        <Text style={styles.btnText}>
          {idEnCours !== null ? 'Enregistrer' : 'Ajouter'}
        </Text>
      </Pressable>

      {idEnCours !== null && (
        <Pressable style={styles.btnAnnuler} onPress={annulerModification}>
          <Text>Annuler</Text>
        </Pressable>
      )}

      {message !== '' && <Text style={styles.message}>{message}</Text>}

      {/* ===== FILTRES ===== */}
      <View style={styles.row}>
        <Pressable
          onPress={() => setFiltre('Toutes')}
          style={[styles.filtreBtn, filtre === 'Toutes' && styles.catActive]}
        >
          <Text>Toutes</Text>
        </Pressable>
        <Pressable
          onPress={() => setFiltre('En attente')}
          style={[styles.filtreBtn, filtre === 'En attente' && styles.catActive]}
        >
          <Text>En attente</Text>
        </Pressable>
      </View>

      {/* ===== LISTE ===== */}
      <FlatList
        data={visibles}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text>Aucune dépense pour le moment.</Text>}
        renderItem={({ item }) => (
          <View style={styles.carte}>
            <Text style={styles.carteTitre}>
              {item.libelle} : {item.montant} MAD
            </Text>
            <Text>
              {item.categorie} | {item.validee ? 'Validée' : 'En attente'}
            </Text>
            <View style={styles.row}>
              <Pressable style={styles.petitBtn} onPress={() => changerStatut(item.id)}>
                <Text>{item.validee ? 'Remettre en attente' : 'Valider'}</Text>
              </Pressable>
              <Pressable style={styles.petitBtn} onPress={() => commencerModification(item)}>
                <Text>Modifier</Text>
              </Pressable>
              <Pressable style={styles.petitBtn} onPress={() => supprimer(item.id)}>
                <Text>Supprimer</Text>
              </Pressable>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, paddingTop: 50, backgroundColor: '#fff' },
  titre: { fontSize: 26, fontWeight: 'bold', color: '#00235C', textAlign: 'center' },
  sousTitre: { textAlign: 'center', marginBottom: 12, color: '#555' },
  stats: { backgroundColor: '#E7F0FF', padding: 12, borderRadius: 10, marginBottom: 12, gap: 2 },
  vert: { color: '#009688', fontWeight: 'bold' },
  rouge: { color: 'red', fontWeight: 'bold' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, marginBottom: 8 },
  row: { flexDirection: 'row', gap: 8, marginBottom: 8, flexWrap: 'wrap' },
  catBtn: { borderWidth: 1, borderColor: '#00235C', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6 },
  catActive: { backgroundColor: '#E7F0FF' },
  btnAjouter: { backgroundColor: '#00235C', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 6 },
  btnText: { color: '#fff', fontWeight: 'bold' },
  btnAnnuler: { borderWidth: 1, borderColor: '#999', padding: 10, borderRadius: 8, alignItems: 'center', marginBottom: 6 },
  message: { color: 'red', fontWeight: 'bold', marginBottom: 8, textAlign: 'center' },
  filtreBtn: { borderWidth: 1, borderColor: '#999', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6 },
  carte: { borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 12, marginBottom: 8, backgroundColor: '#fafafa' },
  carteTitre: { fontWeight: 'bold', fontSize: 16 },
  petitBtn: { borderWidth: 1, borderColor: '#00235C', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5 },
});