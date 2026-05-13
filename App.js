import { useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function App() {
  // State untuk menyimpan daftar transaksi
  const [transactions, setTransactions] = useState([]);

  // State untuk input form
  const [namaTransaksi, setNamaTransaksi] = useState("");
  const [nominal, setNominal] = useState("");

  // ============ LOGIKA UTAMA ============

  // Hitung total pemasukan
  const totalPemasukan = transactions
    .filter((t) => t.tipe === "masuk")
    .reduce((sum, t) => sum + t.nominal, 0);

  // Hitung total pengeluaran
  const totalPengeluaran = transactions
    .filter((t) => t.tipe === "keluar")
    .reduce((sum, t) => sum + t.nominal, 0);

  // Hitung saldo = pemasukan - pengeluaran
  const saldo = totalPemasukan - totalPengeluaran;

  // ============ HANDLER FUNCTIONS ============

  // Handler untuk tambah transaksi
  const handleAddTransaction = (tipe) => {
    // Validasi input kosong
    if (namaTransaksi.trim() === "" || nominal.trim() === "") {
      Alert.alert("Oops!", "Nama dan nominal harus diisi, Bro!");
      return;
    }

    // Validasi nominal harus angka positif
    const parsedNominal = parseFloat(nominal);
    if (isNaN(parsedNominal) || parsedNominal <= 0) {
      Alert.alert("Error", "Nominal harus angka positif, Bro!");
      return;
    }

    // Buat object transaksi baru
    const newTransaction = {
      id: Date.now().toString(),
      ket: namaTransaksi,
      nominal: parsedNominal,
      tipe: tipe,
    };

    // Tambahkan ke array transaksi (di awal supaya yang terbaru di atas)
    setTransactions([newTransaction, ...transactions]);

    // Reset form
    setNamaTransaksi("");
    setNominal("");
  };

  // Handler hapus transaksi
  const handleDeleteTransaction = (id) => {
    setTransactions(transactions.filter((t) => t.id !== id));
  };

  // ============ RENDER ITEM FLATLIST ============

  const renderTransaction = ({ item }) => {
    const isIncome = item.tipe === "masuk";
    const symbolColor = isIncome ? "#22C55E" : "#EF4444";
    const symbol = isIncome ? "+" : "-";

    return (
      <View style={styles.transactionItem}>
        <View style={styles.transactionContent}>
          <Text style={styles.transactionName}>{item.ket}</Text>
          <Text style={styles.transactionId}>ID: {item.id}</Text>
        </View>

        <View style={styles.transactionRight}>
          <Text style={[styles.transactionNominal, { color: symbolColor }]}>
            {symbol} Rp {item.nominal.toLocaleString("id-ID")}
          </Text>
          <TouchableOpacity
            onPress={() => handleDeleteTransaction(item.id)}
            style={styles.deleteBtn}
          >
            <Text style={styles.deleteBtnText}>Hapus</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  // ============ RENDER UTAMA ============

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      {/* DASHBOARD SALDO */}
      <View style={styles.dashboard}>
        <Text style={styles.saldoLabel}>Saldo Anda</Text>
        <Text
          style={[
            styles.saldoAmount,
            { color: saldo >= 0 ? "#22C55E" : "#EF4444" },
          ]}
        >
          Rp {saldo.toLocaleString("id-ID")}
        </Text>

        {/* Info Pemasukan & Pengeluaran */}
        <View style={styles.summaryContainer}>
          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Pemasukan</Text>
            <Text style={styles.summaryAmount_Income}>
              + Rp {totalPemasukan.toLocaleString("id-ID")}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryBox}>
            <Text style={styles.summaryLabel}>Pengeluaran</Text>
            <Text style={styles.summaryAmount_Expense}>
              - Rp {totalPengeluaran.toLocaleString("id-ID")}
            </Text>
          </View>
        </View>
      </View>

      {/* INPUT FORM */}
      <View style={styles.formContainer}>
        <Text style={styles.formTitle}>Tambah Transaksi</Text>

        <TextInput
          style={styles.input}
          placeholder="Nama Transaksi (Cth: Beli Kopi)"
          placeholderTextColor="#999"
          value={namaTransaksi}
          onChangeText={setNamaTransaksi}
        />

        <TextInput
          style={styles.input}
          placeholder="Nominal (Angka saja)"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={nominal}
          onChangeText={setNominal}
        />

        {/* BUTTON PEMASUKAN & PENGELUARAN */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.buttonMasuk]}
            onPress={() => handleAddTransaction("masuk")}
          >
            <Text style={styles.buttonText}>+ Pemasukan</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.buttonKeluar]}
            onPress={() => handleAddTransaction("keluar")}
          >
            <Text style={styles.buttonText}>- Pengeluaran</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* DAFTAR TRANSAKSI (FLATLIST) */}
      <View style={styles.listContainer}>
        <Text style={styles.listTitle}>Riwayat Transaksi</Text>

        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>Belum ada transaksi, Bro!</Text>
          </View>
        ) : (
          <FlatList
            data={transactions}
            renderItem={renderTransaction}
            keyExtractor={(item) => item.id}
            scrollEnabled={true}
            contentContainerStyle={styles.flatListContent}
          />
        )}
      </View>
    </KeyboardAvoidingView>
  );
}

// ============ STYLING ============

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8F9FA",
  },

  // ---- DASHBOARD ----
  dashboard: {
    backgroundColor: "#003366",
    paddingTop: 50,
    paddingBottom: 30,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },

  saldoLabel: {
    fontSize: 14,
    color: "#B0C4DE",
    marginBottom: 8,
    fontWeight: "500",
  },

  saldoAmount: {
    fontSize: 36,
    fontWeight: "bold",
    marginBottom: 20,
  },

  summaryContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    borderRadius: 12,
    padding: 15,
  },

  summaryBox: {
    flex: 1,
    alignItems: "center",
  },

  summaryLabel: {
    fontSize: 12,
    color: "#B0C4DE",
    marginBottom: 5,
  },

  summaryAmount_Income: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#22C55E",
  },

  summaryAmount_Expense: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#EF4444",
  },

  divider: {
    width: 1,
    height: 40,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
  },

  // ---- FORM ----
  formContainer: {
    backgroundColor: "white",
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    marginHorizontal: 15,
    marginTop: -15,
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  formTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#003366",
    marginBottom: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 14,
    color: "#000",
    backgroundColor: "#F3F4F6",
  },

  buttonContainer: {
    flexDirection: "row",
    gap: 10,
    justifyContent: "space-between",
  },

  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonMasuk: {
    backgroundColor: "#22C55E",
  },

  buttonKeluar: {
    backgroundColor: "#EF4444",
  },

  buttonText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 14,
  },

  // ---- FLATLIST ----
  listContainer: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 20,
    marginBottom: 10,
  },

  listTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#003366",
    marginBottom: 12,
  },

  flatListContent: {
    paddingBottom: 10,
  },

  transactionItem: {
    backgroundColor: "white",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },

  transactionContent: {
    flex: 1,
  },

  transactionName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1F2937",
    marginBottom: 4,
  },

  transactionId: {
    fontSize: 11,
    color: "#9CA3AF",
  },

  transactionRight: {
    alignItems: "flex-end",
    gap: 8,
  },

  transactionNominal: {
    fontSize: 14,
    fontWeight: "bold",
  },

  deleteBtn: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },

  deleteBtnText: {
    color: "#DC2626",
    fontSize: 11,
    fontWeight: "600",
  },

  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },

  emptyStateText: {
    fontSize: 16,
    color: "#9CA3AF",
    fontWeight: "500",
  },
});
