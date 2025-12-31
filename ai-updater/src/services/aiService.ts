import Groq from 'groq-sdk';
import { ReferenceArticle } from '../types';
import { logger } from '../utils/logger';

const apiKey = process.env.GROQ_API_KEY || '';
if (!apiKey) {
  throw new Error('GROQ_API_KEY is not set in environment variables');
}
logger.info(`Initializing Groq with API key: ${apiKey.substring(0, 20)}...`);

const groq = new Groq({
  apiKey: apiKey
});

export async function enhanceArticleWithAI(
  originalTitle: string,
  originalContent: string,
  references: ReferenceArticle[]
): Promise<string> {
  try {
    const referencesText = references
      .map((ref, index) => `
Reference ${index + 1}: ${ref.title}
URL: ${ref.url}
Content: ${ref.content.substring(0, 2000)}...
`)
      .join('\n\n');

    const prompt = `You are a professional content writer tasked with creating an enhanced, 100% original article based on the style and information from reference materials.

Original Article Title: ${originalTitle}
Original Content: ${originalContent}

Reference Materials:
${referencesText}

Your task:
1. Read and understand the style, tone, and approach used in the reference articles
2. Create a COMPLETELY NEW and ORIGINAL article on the same topic as the original
3. The new article MUST be 100% unique - do not copy any sentences from the references
4. Match the professional tone and style demonstrated in the references
5. Make it engaging, well-structured, and informative
6. Aim for approximately 500-800 words
7. Use proper headings, subheadings, and paragraphs
8. Include relevant insights and practical information

Important: Your response should be ONLY the new article content, without any meta-commentary, explanations, or references to this prompt.`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "user",
          content: prompt
        }
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.7,
      max_tokens: 2048
    });

    const enhancedContent = chatCompletion.choices[0]?.message?.content || '';

    logger.info(`   Generated ${enhancedContent.length} characters of content`);
    
    return enhancedContent;

  } catch (error: any) {
    logger.error('Error enhancing article with AI:', error);
    throw new Error(`AI enhancement failed: ${error.message}`);
  }
}
