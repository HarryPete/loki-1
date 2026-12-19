import { motion } from "framer-motion"

const PersonalCard = ({ account }) => (
    <motion.div
        className="w-full"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    />
)

export default PersonalCard
