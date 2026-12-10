"use client";

import type { ReactElement } from "react";
import {
  Document,
  Page,
  StyleSheet,
  Text,
  View,
  type DocumentProps,
} from "@react-pdf/renderer";
import type { AtsRewrite } from "@/types/roast";

interface AtsResumePdfProps {
  resume: AtsRewrite;
}

function getDensityStyles(resume: AtsRewrite) {
  const totalBullets =
    (resume.experience?.reduce((acc, e) => acc + e.bullets.length, 0) ?? 0) +
    (resume.projects?.reduce((acc, p) => acc + p.bullets.length, 0) ?? 0);
  const totalRoles =
    (resume.experience?.length ?? 0) + (resume.projects?.length ?? 0);

  const isDense = totalBullets > 11 || totalRoles > 5;

  return StyleSheet.create({
    page: {
      paddingTop: isDense ? 24 : 30,
      paddingBottom: isDense ? 22 : 28,
      paddingHorizontal: 36,
      fontFamily: "Helvetica",
      fontSize: isDense ? 8.8 : 9.4,
      lineHeight: isDense ? 1.3 : 1.38,
      color: "#111111",
      backgroundColor: "#FFFFFF",
    },
    header: {
      alignItems: "center",
      textAlign: "center",
      marginBottom: isDense ? 8 : 11,
      paddingBottom: isDense ? 6 : 8,
      borderBottomWidth: 1.25,
      borderBottomColor: "#111111",
    },
    name: {
      fontFamily: "Helvetica-Bold",
      fontSize: isDense ? 16 : 18,
      lineHeight: 1.22,
      letterSpacing: 0.9,
      marginBottom: 4,
      textTransform: "uppercase",
      color: "#000000",
    },
    contact: {
      fontFamily: "Helvetica",
      fontSize: isDense ? 8.2 : 8.8,
      lineHeight: 1.35,
      color: "#333333",
    },
    section: {
      marginBottom: isDense ? 7 : 10,
    },
    sectionHeading: {
      fontFamily: "Helvetica-Bold",
      fontSize: isDense ? 9.5 : 10,
      lineHeight: 1.2,
      textTransform: "uppercase",
      letterSpacing: 0.85,
      color: "#000000",
      borderBottomWidth: 0.85,
      borderBottomColor: "#222222",
      paddingBottom: 2.5,
      marginBottom: isDense ? 4.5 : 6,
    },
    summaryText: {
      lineHeight: isDense ? 1.32 : 1.4,
      color: "#1A1A1A",
    },
    entryBlock: {
      marginBottom: isDense ? 5 : 7,
    },
    entryHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 1.5,
    },
    entryTitle: {
      fontFamily: "Helvetica-Bold",
      fontSize: isDense ? 9.1 : 9.6,
      lineHeight: 1.28,
      color: "#000000",
      flex: 1,
      paddingRight: 10,
    },
    entryMeta: {
      fontFamily: "Helvetica-Oblique",
      fontSize: isDense ? 8.3 : 8.8,
      lineHeight: 1.28,
      color: "#333333",
      textAlign: "right",
      flexShrink: 0,
      maxWidth: "44%",
    },
    entrySubRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 2,
    },
    entrySubLeft: {
      fontFamily: "Helvetica-Oblique",
      fontSize: isDense ? 8.5 : 9,
      lineHeight: 1.28,
      color: "#222222",
      flex: 1,
      paddingRight: 10,
    },
    bulletList: {
      marginTop: 2,
      marginLeft: 6,
    },
    bulletRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      marginBottom: isDense ? 1.8 : 2.4,
    },
    bulletDot: {
      width: 10,
      fontFamily: "Helvetica-Bold",
      fontSize: isDense ? 8.8 : 9.2,
      lineHeight: isDense ? 1.3 : 1.36,
      color: "#111111",
    },
    bulletText: {
      flex: 1,
      lineHeight: isDense ? 1.3 : 1.36,
      color: "#1A1A1A",
    },
    skillRow: {
      marginBottom: isDense ? 2 : 2.8,
      lineHeight: isDense ? 1.3 : 1.36,
    },
    skillCategory: {
      fontFamily: "Helvetica-Bold",
      color: "#000000",
    },
    skillItems: {
      fontFamily: "Helvetica",
      color: "#1A1A1A",
    },
  });
}

export function AtsResumePdfDocument({
  resume,
}: AtsResumePdfProps): ReactElement<DocumentProps> {
  const s = getDensityStyles(resume);

  return (
    <Document title={`${resume.full_name} — ATS Resume`}>
      <Page size="A4" style={s.page}>
        {/* Header */}
        <View style={s.header}>
          <Text style={s.name}>{resume.full_name}</Text>
          <Text style={s.contact}>{resume.contact_line}</Text>
        </View>

        {/* Summary */}
        {resume.summary ? (
          <View style={s.section}>
            <Text style={s.sectionHeading}>Summary</Text>
            <Text style={s.summaryText}>{resume.summary}</Text>
          </View>
        ) : null}

        {/* Education */}
        {resume.education?.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionHeading}>Education</Text>
            {resume.education.map((edu, idx) => (
              <View key={idx} style={s.entryBlock}>
                <View style={s.entryHeader}>
                  <Text style={s.entryTitle}>{edu.institution}</Text>
                  <Text style={s.entryMeta}>{edu.duration}</Text>
                </View>
                <View style={s.entrySubRow}>
                  <Text style={s.entrySubLeft}>{edu.degree}</Text>
                  <Text style={s.entryMeta}>{edu.score}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* Experience */}
        {resume.experience?.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionHeading}>Experience</Text>
            {resume.experience.map((exp, idx) => (
              <View key={idx} style={s.entryBlock}>
                <View style={s.entryHeader}>
                  <Text style={s.entryTitle}>
                    {exp.role} — {exp.company}
                  </Text>
                  <Text style={s.entryMeta}>
                    {exp.duration}
                    {exp.location ? ` | ${exp.location}` : ""}
                  </Text>
                </View>
                <View style={s.bulletList}>
                  {exp.bullets.map((bullet, bi) => (
                    <View key={bi} style={s.bulletRow}>
                      <Text style={s.bulletDot}>•</Text>
                      <Text style={s.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* Projects */}
        {resume.projects?.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionHeading}>Projects</Text>
            {resume.projects.map((proj, idx) => (
              <View key={idx} style={s.entryBlock}>
                <View style={s.entryHeader}>
                  <Text style={s.entryTitle}>{proj.name}</Text>
                  <Text style={s.entryMeta}>{proj.tech_stack}</Text>
                </View>
                <View style={s.bulletList}>
                  {proj.bullets.map((bullet, bi) => (
                    <View key={bi} style={s.bulletRow}>
                      <Text style={s.bulletDot}>•</Text>
                      <Text style={s.bulletText}>{bullet}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {/* Technical Skills */}
        {resume.skills?.length > 0 ? (
          <View style={s.section}>
            <Text style={s.sectionHeading}>Technical Skills</Text>
            {resume.skills.map((sk, idx) => (
              <View key={idx} style={s.skillRow}>
                <Text>
                  <Text style={s.skillCategory}>{sk.category}: </Text>
                  <Text style={s.skillItems}>{sk.items}</Text>
                </Text>
              </View>
            ))}
          </View>
        ) : null}
      </Page>
    </Document>
  );
}
