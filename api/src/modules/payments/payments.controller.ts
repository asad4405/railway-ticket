import paymentsService from "./payments.service";

const getAllPayments = async () => {
    const payments = await paymentsService.loadPayments();
    return payments;
}

export default { 
    getAllPayments, 
}