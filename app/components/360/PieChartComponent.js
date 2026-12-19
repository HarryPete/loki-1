'use client'

import { motion } from "framer-motion";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";

const COLORS = [
    "hsl(var(--primary))",
    "hsl(var(--primary) / 0.6)",
    "hsl(var(--muted-foreground))"
];

const PieChartComponent = ({data, yLabel, title, CustomTooltip}) =>
{
	return (
		<motion.div
			className='bg-card border border-border rounded-2xl p-6'
			initial={{ opacity: 0, y: 12 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
		>
			<h2 className="text-xl font-bold text-center text-foreground">{title}</h2>
			<div className='h-72'>
				<ResponsiveContainer width={"100%"} height={"100%"}>
					<PieChart>
						<Pie
							data={data}
							cx={"50%"}
							cy={"50%"}
							labelLine={false}
                            innerRadius={50}
							outerRadius={80}
							fill='hsl(var(--primary))'
							dataKey={yLabel}>
							{data.map((entry, index) => (
								<Cell key={index} fill={COLORS[index % COLORS.length]} />
							))}
						</Pie>
						<Tooltip content={<CustomTooltip/>}/>
					</PieChart>
				</ResponsiveContainer>
			</div>
		</motion.div>
	);
};

export default PieChartComponent;
