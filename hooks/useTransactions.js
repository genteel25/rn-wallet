// React custom hook file

import { useCallback, useState } from "react"
import { Alert } from "react-native";
import { API_URL } from "../constants/api";



// const API_URL = "https://wallet-api-d5et.onrender.com/api"


export const useTransactions = (userId) => {
    console.log("user id", userId)
    const [transactions, setTransactions] = useState([]);
    const [summary, setSummary] = useState({
        balance: 0, 
        income: 0, 
        expenses: 0,
    })
    const [isLoading, setIsLoading] = useState(true)

    //use callback i sused for performance reasons, it will memoize the function
    const fetchTransactions = useCallback(async() => {
        try{
            const response = await fetch(`${API_URL}/transactions/${userId}`);
            const data = await response.json();
            console.log("transaction function", data)
            setTransactions(data.transactions);
        } catch(e) {
            console.error(e);
        }
    }, [userId],)

    const fetchSummary = useCallback(async() => {
        try{
            const response = await fetch(`${API_URL}/transactions/summary/${userId}`);
            const data = await response.json();
            console.log("summary function", data)
            setSummary(data);
        } catch(e) {
            console.error(e);
        }
    }, [userId],)

    const loadData = useCallback(async() => {
        if(!userId) return;
        setIsLoading(true);
        //Cab be run in parallel
        try{
            await Promise.all([fetchTransactions(), fetchSummary()]);
        } catch(e) {
            console.error(e);
        }finally {
            setIsLoading(false);
        }
    }, [fetchTransactions, fetchSummary, userId],)

    const deleteTransaction = async (id) => {
        try{
        const response =    await fetch(`${API_URL}/transactions/${id}`, {
                method: "DELETE",
            });
        if(!response.ok) throw new Error("Failed to delete transaction");
        await loadData();
        Alert.alert("Success", "Transaction deleted successfully");
            
        } catch(e) {
            Alert.alert("Error", e.message);
            console.error(e);
        }
    }

    return {transactions, summary, isLoading, loadData, deleteTransaction}
}