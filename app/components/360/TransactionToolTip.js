const TransactionToolTip = ({ active, payload, label }) =>
{
	if (active && payload && payload.length)
	{
		const type = payload[0].payload.Type
		const transactions = payload[0].payload.Count
		console.log(payload)

	  	return (
		<div style={{ backgroundColor: 'hsl(var(--card))', color: 'hsl(var(--foreground))', padding: '8px 12px', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: '12px' }}>
		  <h4 className="font-semibold mb-1">{label}</h4>
		  <p>Transaction Type: {type}</p>
		  <p>Transactions: {transactions}</p>
		</div>
	  );
	}
}

export default TransactionToolTip
