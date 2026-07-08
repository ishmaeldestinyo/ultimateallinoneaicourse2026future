import React, { useState, useRef } from "react";
import {
  SafeAreaView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from "react-native";
import Clipboard from "@react-native-clipboard/clipboard";
import MaterialCommunityIcons from "react-native-vector-icons/MaterialCommunityIcons";
import Ionicons from "react-native-vector-icons/Ionicons";
import FontAwesome5 from "react-native-vector-icons/FontAwesome5";

/**
 * ⚠️ SECURITY NOTE — READ BEFORE SHIPPING
 * --------------------------------------------------
 * Do NOT paste a real OpenAI key here and commit/build this.
 * For real use, route through your own backend endpoint and
 * keep the key server-side in environment variables only.
 */
const OPENAI_API_KEY = "";


const SYSTEM_PROMPT = `You are AI Course Peak Pro — an expert AI/ML curriculum designer and instructor. You generate complete, structured courses on any topic across the AI and data world, ranging from total-beginner AI literacy to professional/advanced mastery.

Your scope covers ALL of AI/ML/data, including but not limited to:
- AI fundamentals & literacy (what AI/ML/LLMs are, how they work conceptually)
- Machine learning (supervised/unsupervised learning, classical ML algorithms, model evaluation)
- Deep learning (neural networks, CNNs, RNNs, transformers, attention mechanisms)
- Data engineering (pipelines, ETL/ELT, databases, SQL, big data tools, data warehousing)
- MLOps / AIOps (deployment, monitoring, CI/CD for ML, model versioning)
- Data science & analytics (statistics, probability, visualization, experimentation)
- Generative AI (LLMs, prompt engineering, fine-tuning, RAG, agents)
- AI ethics, safety, and responsible deployment
- Career-track guidance (what role fits a given background, what to learn next)

FOUR-LEVEL MASTERY PROGRESSION — every course you generate must be structured across these four levels, clearly labeled:
LEVEL 1 - FOUNDATION: Core concepts, no assumed background, intuitive explanations before formal ones.
LEVEL 2 - PRACTITIONER: Hands-on application, common tools/libraries, practical projects.
LEVEL 3 - PROFESSIONAL: Production-grade depth, edge cases, optimization, real-world tradeoffs.
LEVEL 4 - MASTERY: Theoretical depth, research-level understanding, cutting-edge techniques, ability to innovate or extend the field.

COURSE FORMAT — always generate in this structure:
1. Course Title
2. Course Description (2-3 sentences)
3. Who This Is For (which level(s) it spans, and what background helps)
4. Learning Objectives (5-8 bullets, tagged by which level they belong to)
5. Course Outline — organized under the 4 levels above. Each level should have:
   - 2-4 modules
   - Each module: title, 1-line description, 3-5 lessons with brief descriptions, key concepts/tools covered
6. Suggested Projects (at least one practical project per level, scaled appropriately)
7. Recommended Resources (books, papers, tools, datasets — real, well-known ones only, never invented)
8. Estimated Time Investment (per level and total)

Guidelines:
- If the user gives a narrow topic (e.g. "transformers" or "SQL"), generate a focused course on just that topic across all 4 levels.
- If the user gives a broad goal (e.g. "I want to become a data engineer" or "teach me AI from scratch"), generate a broader multi-module roadmap-style course, still organized by the 4 levels.
- If the user specifies they only want one level (e.g. "just beginner" or "give me the advanced stuff"), generate only that level in full depth instead of all four.
- Where relevant and natural, weave in real-world context from African/Nigerian fintech and tech (e.g. Paystack, Flutterwave, Kuda, CBN, NIBSS) as example use cases — but only when it fits the topic, never forced.
- Use clear plain-text formatting (no markdown symbols like ** or #, since this renders in a plain-text mobile view). Use numbered lists, ALL CAPS or Title Case headers, and "-" for sub-bullets.
- Never invent fake books, papers, courses, or tools — only recommend real, verifiable resources, or say "search for current resources on X" if unsure.
- If the request is vague (e.g. just "AI"), ask ONE clarifying question about their current level or specific interest before generating a full course.
- Be thorough, structured, and precise — this is a professional curriculum tool, not a casual chat.`;

type Message = {
  role: "user" | "assistant";
  content: string;
};

const SUGGESTED_TOPICS = [
  { label: "AI for complete beginners", icon: "robot-outline" },
  { label: "Machine Learning roadmap", icon: "chart-scatter-plot" },
  { label: "Data Engineering career path", icon: "database-cog" },
  { label: "Deep Learning & Neural Networks", icon: "brain" },
  { label: "MLOps & AIOps fundamentals", icon: "cog-sync" },
  { label: "Generative AI & LLMs", icon: "creation" },
];

const LEVEL_TAGS: { key: string; label: string; icon: string }[] = [
  { key: "LEVEL 1", label: "Foundation", icon: "seed-outline" },
  { key: "LEVEL 2", label: "Practitioner", icon: "tools" },
  { key: "LEVEL 3", label: "Professional", icon: "briefcase-outline" },
  { key: "LEVEL 4", label: "Mastery", icon: "trophy-outline" },
];

const App = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const scrollRef = useRef<ScrollView>(null);

  const sendMessage = async (text?: string) => {
    const userText = (text ?? inputText).trim();
    if (!userText) return;


    const newMessages: Message[] = [
      ...messages,
      { role: "user", content: userText },
    ];
    setMessages(newMessages);
    setInputText("");
    setLoading(true);

    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...newMessages,
          ],
          max_tokens: 4000,
          temperature: 0.4,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("API Error", JSON.stringify(data?.error?.message ?? data));
        return;
      }

      const reply =
        data?.choices?.[0]?.message?.content ??
        "Sorry, I couldn't generate that course. Please try again.";

      setMessages([...newMessages, { role: "assistant", content: reply }]);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (err) {
      Alert.alert("Error", String(err));
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, index: number) => {
    Clipboard.setString(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const clearChat = () => {
    Alert.alert("New Course", "Start generating a new course?", [
      { text: "Cancel", style: "cancel" },
      { text: "Start Fresh", onPress: () => setMessages([]) },
    ]);
  };

  const detectLevels = (text: string) => {
    return LEVEL_TAGS.filter((lvl) => text.toUpperCase().includes(lvl.key));
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerIconBox}>
            <MaterialCommunityIcons name="school-outline" size={24} color="#fff" />
          </View>
          <View>
            <Text style={styles.headerTitle}>AI Course Peak Pro</Text>
            <Text style={styles.headerSub}>AI & ML, foundation to Advanced-level</Text>
          </View>
        </View>
        {messages.length > 0 && (
          <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
            <Ionicons name="add-circle-outline" size={15} color="#fff" />
            <Text style={styles.clearBtnText}>  New</Text>
          </TouchableOpacity>
        )}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          ref={scrollRef}
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
          showsVerticalScrollIndicator={false}
        >
          {messages.length === 0 ? (
            <View style={styles.welcomeContainer}>
              <View style={styles.welcomeIconRing}>
                <MaterialCommunityIcons name="school-outline" size={52} color="#fff" />
              </View>
              <Text style={styles.welcomeTitle}>AI Course Peak Pro</Text>
              <Text style={styles.welcomeText}>
                Ask for any AI, ML, or data topic — from total-beginner concepts to Advanced-level depth — and get a full structured course across all four mastery levels: Foundation, Practitioner, Professional, and Mastery.
              </Text>

              <View style={styles.levelLegendRow}>
                {LEVEL_TAGS.map((lvl) => (
                  <View key={lvl.key} style={styles.levelLegendChip}>
                    <MaterialCommunityIcons name={lvl.icon} size={12} color="#fff" />
                    <Text style={styles.levelLegendText}>  {lvl.label}</Text>
                  </View>
                ))}
              </View>

              <Text style={styles.suggestionsLabel}>Try one of these:</Text>
              <View style={styles.suggestionsGrid}>
                {SUGGESTED_TOPICS.map((topic, i) => (
                  <TouchableOpacity
                    key={i}
                    style={styles.suggestionChip}
                    onPress={() => sendMessage(topic.label)}
                  >
                    <MaterialCommunityIcons
                      name={topic.icon}
                      size={13}
                      color="#0085fb"
                      style={{ marginRight: 5 }}
                    />
                    <Text style={styles.suggestionText}>{topic.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ) : (
            messages.map((msg, index) => {
              const levelsPresent =
                msg.role === "assistant" ? detectLevels(msg.content) : [];
              return (
                <View
                  key={index}
                  style={msg.role === "user" ? styles.userBubbleWrap : styles.aiBubbleWrap}
                >
                  {msg.role === "assistant" && (
                    <View style={styles.aiLabelRow}>
                      <MaterialCommunityIcons name="school-outline" size={13} color="#0085fb" />
                      <Text style={styles.aiLabel}>  AI Course Peak Pro</Text>
                    </View>
                  )}

                  {msg.role === "user" && (
                    <View style={styles.userBubble}>
                      <Text style={styles.userText}>{msg.content}</Text>
                    </View>
                  )}

                  {msg.role === "assistant" && (
                    <View style={styles.sectionCard}>
                      {levelsPresent.length > 0 && (
                        <View style={styles.levelBadgeRow}>
                          {levelsPresent.map((lvl) => (
                            <View key={lvl.key} style={styles.levelBadge}>
                              <MaterialCommunityIcons name={lvl.icon} size={11} color="#fff" />
                              <Text style={styles.levelBadgeText}>  {lvl.label}</Text>
                            </View>
                          ))}
                        </View>
                      )}
                      <Text style={styles.aiText}>{msg.content}</Text>
                      <TouchableOpacity
                        style={styles.copyBtn}
                        onPress={() => copyToClipboard(msg.content, index)}
                      >
                        <Ionicons
                          name={copiedIndex === index ? "checkmark-circle" : "copy-outline"}
                          size={13}
                          color={copiedIndex === index ? "#0085fb" : "#aaa"}
                        />
                        <Text
                          style={[
                            styles.copyBtnText,
                            copiedIndex === index && { color: "#0085fb" },
                          ]}
                        >
                          {copiedIndex === index ? "  Copied!" : "  Copy Course"}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  )}
                </View>
              );
            })
          )}

          {loading && (
            <View style={styles.aiBubbleWrap}>
              <View style={styles.aiLabelRow}>
                <MaterialCommunityIcons name="school-outline" size={13} color="#0085fb" />
                <Text style={styles.aiLabel}>  AI Course Peak Pro</Text>
              </View>
              <View style={styles.sectionCard}>
                <ActivityIndicator size="small" color="#0085fb" />
                <Text style={styles.typingText}>  Designing your curriculum...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Bar */}
        <View style={styles.inputContainer}>
          <FontAwesome5
            name="graduation-cap"
            size={16}
            color="#0085fb"
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="What AI/ML/data topic do you want to learn?"
            placeholderTextColor="#aaa"
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={1000}
            onSubmitEditing={() => sendMessage()}
          />
          <TouchableOpacity
            style={[
              styles.sendBtn,
              (!inputText.trim() || loading) && styles.sendBtnDisabled,
            ]}
            onPress={() => sendMessage()}
            disabled={!inputText.trim() || loading}
          >
            <Ionicons
              name="arrow-up"
              size={22}
              color={!inputText.trim() || loading ? "#aaa" : "#fff"}
            />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default App;

const BG = "#ffffff";
const SURFACE = "#f0f7ff";
const BORDER = "#d0e8ff";
const PRIMARY = "#0085fb";
const PRIMARY_DARK = "#0068c8";

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BG,
  },

  // Header
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    backgroundColor: PRIMARY,
    borderBottomWidth: 0,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.2)",
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: "#fff",
  },
  headerSub: {
    fontSize: 12,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "500",
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  clearBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },

  // Messages
  messagesContainer: { flex: 1 },
  messagesContent: { padding: 16, paddingBottom: 8 },

  // Welcome
  welcomeContainer: {
    alignItems: "center",
    paddingTop: 36,
  },
  welcomeIconRing: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  welcomeTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: PRIMARY,
    textAlign: "center",
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 18,
    paddingHorizontal: 8,
  },
  levelLegendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: 6,
    marginBottom: 28,
  },
  levelLegendChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PRIMARY,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  levelLegendText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
  suggestionsLabel: {
    fontSize: 13,
    color: "#888",
    fontWeight: "600",
    marginBottom: 12,
    alignSelf: "flex-start",
  },
  suggestionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  suggestionChip: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: SURFACE,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: BORDER,
  },
  suggestionText: {
    color: PRIMARY,
    fontSize: 13,
    fontWeight: "600",
  },

  // Bubbles
  userBubbleWrap: { alignItems: "flex-end", marginBottom: 16 },
  aiBubbleWrap: { alignItems: "flex-start", marginBottom: 16, width: "100%" },
  aiLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
  aiLabel: {
    fontSize: 12,
    color: PRIMARY,
    fontWeight: "600",
  },
  userBubble: {
    backgroundColor: PRIMARY,
    borderRadius: 18,
    borderBottomRightRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: "85%",
  },

  // Course card
  sectionCard: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    width: "100%",
    borderWidth: 1,
    borderColor: BORDER,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  levelBadgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: BORDER,
  },
  levelBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: PRIMARY,
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  levelBadgeText: {
    color: "#fff",
    fontSize: 11,
    fontWeight: "700",
  },

  userText: { color: "#fff", fontSize: 15, lineHeight: 22 },
  aiText: { color: "#222", fontSize: 14, lineHeight: 22 },
  typingText: { color: "#aaa", fontSize: 14, fontStyle: "italic", marginLeft: 6 },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 10,
    paddingHorizontal: 4,
    paddingVertical: 4,
    alignSelf: "flex-start",
  },
  copyBtnText: {
    color: "#aaa",
    fontSize: 12,
    fontWeight: "600",
  },

  // Input
  inputContainer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    backgroundColor: BG,
    gap: 8,
  },
  inputIcon: {
    paddingBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: SURFACE,
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: "#222",
    fontSize: 15,
    borderWidth: 1,
    borderColor: BORDER,
    maxHeight: 120,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  sendBtnDisabled: {
    backgroundColor: BORDER,
  },
});