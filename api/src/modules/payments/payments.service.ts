import { paymentsCollection } from "./payments.model"

const loadPayments = async () => {
    return paymentsCollection.find().toArray();
}

export default {
    loadPayments,
}