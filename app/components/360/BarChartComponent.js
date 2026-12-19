'use client'

import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { motion } from "framer-motion";

const BarChartComponent = ({data, xLabel, yLabel, title, CustomTooltip}) =>
{

	return (
		<motion.div
			className='flex flex-col justify-between bg-card border border-border rounded-2xl p-6'
			initial={{ opacity: 0, y: 12 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
		>
			<h2 className='text-xl font-semibold mb-4 text-center text-foreground'>{title}</h2>

			<div className='h-60'>
				<ResponsiveContainer>
					<BarChart data={data}>
						<CartesianGrid strokeDasharray='3 3' stroke='hsl(var(--border))' />
						<XAxis dataKey={xLabel} stroke='hsl(var(--muted-foreground))' />
						<YAxis stroke='hsl(var(--muted-foreground))' />
						<Tooltip contentStyle={{backgroundColor: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', color: 'hsl(var(--foreground))'}} content={<CustomTooltip/>}/>
						<Bar dataKey={yLabel} fill='hsl(var(--primary))' />
					</BarChart>
				</ResponsiveContainer>
			</div>
		</motion.div>
	);
};
export default BarChartComponent;
