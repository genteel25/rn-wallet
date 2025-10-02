import { useUser } from '@clerk/clerk-expo'
import { useEffect, useState } from 'react';
import {View, Image, Text, TouchableOpacity, FlatList, Alert, RefreshControl} from 'react-native'
import { useTransactions } from '../../hooks/useTransactions';
import PageLoader from '@/components/PageLoader';
import { styles } from '@/assets/styles/home.styles'
// import { COLORS } from '@/constants/colors.js'
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {SignOutButton} from '@/components/SignOutButton.jsx';
import BalanceCard from '@/components/BalanceCard.jsx';
import TransactionItem from '@/components/TransactionItem.jsx';
import NoTransactionsFound from '@/components/NoTransactionFound.jsx';



export default function Page() {
  const { user } = useUser();
  const {refreshing, setRefreshing} = useState(false) 
  const {transactions, summary, isLoading, loadData, deleteTransaction} = useTransactions(user.id);
  console.log("transactions", transactions)

  const onRefresh = async() => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }
  const handleDelete = async (id) => {
    Alert.alert("Delete Transaction", "Are you sure you want to delete this transaction?", [
      {
        text: "Cancel",
        style: "cancel"
      },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          await deleteTransaction(id);
        }
      }
    ]);
  }

  useEffect(() => {
    loadData();
  }, [loadData]);

  if(isLoading && !refreshing){
    return <PageLoader/>
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* HEADER */}
        <View style={styles.header}>
        {/* LEFT */}
        <View style={styles.headerLeft}>
          <Image 
            source={require('../../assets/images/logo.png')} 
            style={styles.headerLogo} 
            resizeMethod='contain' 
          />
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>Welcome,</Text>
            <Text style={styles.usernameText}>
              {user?.emailAddresses[0].emailAddress.split("@")[0]}
            </Text>
          </View>
        </View>
        {/* RIGHT */}
        <View style={styles.headerRight}>
          <TouchableOpacity style={styles.addButton} onPress={() => router.push("/create")}>
            <Ionicons name="add" size={20} color="#fff" />
            <Text style={styles.addButtonText}>Add</Text>
          </TouchableOpacity>
          <SignOutButton />
        </View>
        </View>
        <BalanceCard summary={summary} />
        <View style={styles.transactionHeaderContainer}>
          <Text style={styles.sectionTitle}>Recent Transactions</Text>
        </View>
        <FlatList 
          style={styles.transactionsList}
          contentContainerStyle={styles.transactionsListContent}
          data={transactions}
          keyExtractor={(item) => item.id}
          renderItem={({item}) => 
             <TransactionItem 
            item={item} 
            onDelete={() => handleDelete(item.id)} 
          />
          }
          ListEmptyComponent={<NoTransactionsFound />}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
        />
      </View>
    </View>
  )
}