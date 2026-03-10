import { View, ScrollView } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { Screen } from "../../components/Screen";
import { Title, Subtitle, Body, Caption } from "../../components/Typography";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";

// Mock Data Type
interface TriageResult {
    risk_level: "Low" | "Moderate" | "Urgent" | "Emergency";
    likely_category: string;
    confidence_score: number;
    reasoning: string[];
    pathway: string[];
    safety_note: string;
}

export default function Results() {
    const router = useRouter();
    const params = useLocalSearchParams();

    // Parse the result from params, fallback to mock if direct testing
    let result: TriageResult;
    try {
        result = params.result ? JSON.parse(params.result as string) : {
            risk_level: "Emergency",
            likely_category: "Suspicious Lesion",
            confidence_score: 88,
            reasoning: [
                "Irregular border detected",
                "Asymmetry in shape",
                "Color variation present"
            ],
            pathway: ["call_ambulance", "navigate_er"],
            safety_note: "Based on the image analysis, professional evaluation is recommended immediately.",
        };
    } catch (e) {
        // Fallback mock
        result = {
            risk_level: "Moderate",
            likely_category: "Inflammatory",
            confidence_score: 75,
            reasoning: ["Redness", "Swelling"],
            pathway: ["schedule_appt", "monitor_symptoms"],
            safety_note: "Consult a doctor if symptoms worsen.",
        };
    }

    const getRiskColor = (level: string) => {
        switch (level) {
            case "Low": return "bg-green-100 text-green-800 border-green-200";
            case "Moderate": return "bg-yellow-100 text-yellow-800 border-yellow-200";
            case "Urgent": return "bg-orange-100 text-orange-800 border-orange-200";
            case "Emergency": return "bg-red-100 text-red-800 border-red-200";
            default: return "bg-slate-100 text-slate-800 border-slate-200";
        }
    };

    const getRiskIcon = (level: string) => {
        switch (level) {
            case "Low": return "check-circle";
            case "Moderate": return "alert-circle";
            case "Urgent": return "alert-circle-outline";
            case "Emergency": return "alert-decagram";
            default: return "help-circle";
        }
    }

    const formatActionString = (action: string) => {
        const words = action.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1));
        return words.join(' ');
    };

    const getActionIcon = (action: string) => {
        switch (action) {
            case "call_ambulance": return "ambulance";
            case "navigate_er": return "hospital-building";
            case "send_triage_alert": return "bell-ring";
            case "instant_teleconsult": return "video";
            case "book_urgent": return "calendar-clock";
            case "schedule_appt": return "calendar-plus";
            case "monitor_symptoms": return "eye-plus";
            case "self_care": return "hand-heart";
            case "track_symptoms": return "chart-timeline";
            case "follow_up_reminder": return "alarm";
            default: return "arrow-right-circle";
        }
    };

    const getActionRoute = (action: string) => {
        // Mock routing based on pathway
        if (action === "instant_teleconsult") return "https://linzo-meet.vercel.app/integrated-room/0jmeos";
        if (action === "call_ambulance") return "tel:911"; // Realistically trigger the emergency modal
        if (action === "schedule_appt" || action === "book_urgent") return "https://www.google.com/maps/search/doctor+near+me";
        return null;
    }

    const handleActionPress = (action: string) => {
        const route = getActionRoute(action);
        if (route) {
            if (route.startsWith('http') || route.startsWith('tel:')) {
                // To keep it simple, just console log, in real app Linking.openURL(route)
                console.log("Navigating to:", route);
            } else {
                router.push(route as any);
            }
        }
    }


    return (
        <Screen safeArea scrollable className="p-6">
            <Title className="mb-2">Analysis Results</Title>
            <Caption className="mb-6">AI-generated triage assessment</Caption>

            <Card className={`mb-6 border-l-4 ${result.risk_level === 'Emergency' ? 'border-l-red-600' : result.risk_level === 'Urgent' ? 'border-l-orange-500' : result.risk_level === 'Moderate' ? 'border-l-yellow-500' : 'border-l-green-500'}`}>
                <View className="flex-row items-center mb-4">
                    <MaterialCommunityIcons
                        name={getRiskIcon(result.risk_level)}
                        size={32}
                        color={result.risk_level === 'Emergency' ? '#dc2626' : result.risk_level === 'Urgent' ? '#f97316' : result.risk_level === 'Moderate' ? '#eab308' : '#22c55e'}
                    />
                    <View className="ml-3">
                        <Caption>Risk Level</Caption>
                        <Title className={result.risk_level === 'Emergency' ? 'text-red-600' : result.risk_level === 'Urgent' ? 'text-orange-600' : result.risk_level === 'Moderate' ? 'text-yellow-600' : 'text-green-600'}>
                            {result.risk_level} Risk
                        </Title>
                    </View>
                </View>

                <View className="bg-slate-50 p-3 rounded-lg mb-3">
                    <Subtitle className="text-base mb-1">Likely Category</Subtitle>
                    <Body className="font-semibold">{result.likely_category}</Body>
                </View>

                <View className="flex-row items-center">
                    <Body className="text-sm text-slate-500 flex-1">
                        Confidence Score: <Body className="font-bold text-slate-700">{result.confidence_score}%</Body>
                    </Body>
                    {result.confidence_score < 60 && (
                        <Caption className="text-orange-500">Low confidence</Caption>
                    )}
                </View>
            </Card>

            <Card className="mb-6">
                <Subtitle className="mb-3 flex-row items-center">
                    <MaterialCommunityIcons name="brain" size={20} color="#0d9488" className="mr-2" />
                    AI Reasoning
                </Subtitle>
                {result.reasoning.map((reason, index) => (
                    <View key={index} className="flex-row items-start mb-2">
                        <View className="w-1.5 h-1.5 rounded-full bg-teal-500 mt-2 mr-2" />
                        <Body className="flex-1 text-sm">{reason}</Body>
                    </View>
                ))}
            </Card>

            <Card className={`mb-6 border ${result.risk_level === 'Emergency' ? 'bg-red-50 border-red-100' : result.risk_level === 'Urgent' ? 'bg-orange-50 border-orange-100' : 'bg-blue-50 border-blue-100'}`}>
                <Subtitle className={`${result.risk_level === 'Emergency' ? 'text-red-900' : result.risk_level === 'Urgent' ? 'text-orange-900' : 'text-blue-900'} mb-3`}>
                    Smart Care Pathway
                </Subtitle>

                <View className="space-y-3 mb-4">
                    {result.pathway && result.pathway.map((action, index) => (
                        <Button
                            key={index}
                            title={formatActionString(action)}
                            onPress={() => handleActionPress(action)}
                            variant={index === 0 ? "primary" : "outline"}
                            className={
                                index === 0 && result.risk_level === 'Emergency' ? 'bg-red-600' :
                                    index === 0 && result.risk_level === 'Urgent' ? 'bg-orange-500' : ''
                            }
                            icon={<MaterialCommunityIcons name={getActionIcon(action) as any} size={20} color={index === 0 ? "white" : "#64748b"} />}
                        />
                    ))}
                </View>

                <Caption className={`${result.risk_level === 'Emergency' ? 'text-red-700' : result.risk_level === 'Urgent' ? 'text-orange-700' : 'text-blue-600'}`}>
                    {result.safety_note}
                </Caption>
            </Card>

            <View className="space-y-3 mb-8">
                <Button
                    title="View Full Report"
                    onPress={() => router.push({ pathname: "/(main)/report", params: { ...params, result: JSON.stringify(result) } })}
                    variant="outline"
                />
                <Button
                    title="Back to Home"
                    onPress={() => router.replace("/(main)")}
                    variant="ghost"
                />
            </View>
        </Screen>
    );
}
