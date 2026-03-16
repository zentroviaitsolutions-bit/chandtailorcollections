import OpenAI from "openai"

// Import products data
import { products } from "@/data/products"

const openai = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY
})

// Check if user is asking for product recommendations
function isAskingForProducts(prompt) {
  const lower = prompt.toLowerCase()
  
  // Keywords that indicate user is asking for product recommendations
  const productKeywords = [
    "show", "suggest", "recommend", "products", "suits", "sarees",
    "blazer", "sherwani", "dress", "fabric", "collection", "available",
    "have you", "what do you", "find", "search", "looking for", "want",
    "best", "custom", "tailor", "fabric", "color", "style", "design"
  ]
  
  return productKeywords.some(keyword => lower.includes(keyword))
}

// Function to recommend products based on prompt
function getProductRecommendations(prompt) {
  const lower = prompt.toLowerCase()
  let recommended = []

  // Match products based on keywords
  products.forEach(product => {
    const nameMatch = product.name.toLowerCase().includes(lower)
    const categoryMatch = product.category?.toLowerCase().includes(lower)
    const tagsMatch = product.tags?.some(tag => lower.includes(tag))
    const descMatch = product.description?.toLowerCase().includes(lower)

    if (nameMatch || categoryMatch || tagsMatch || descMatch) {
      recommended.push(product)
    }
  })

  // Limit to 3 products
  return recommended.slice(0, 3)
}

export async function POST(req) {
  try {
    const body = await req.json()
    const prompt = body?.prompt?.trim() || body?.question?.trim()

    if (!prompt) {
      return Response.json(
        { error: "Prompt is required." },
        { status: 400 }
      )
    }

    // Check if user is asking for products
    const wantProducts = isAskingForProducts(prompt)
    let recommendedProducts = []

    // If asking for products, return them immediately (no AI call needed)
    if (wantProducts) {
      recommendedProducts = getProductRecommendations(prompt)
      
      return Response.json({ 
        success: true,
        data: {
          choices: [
            {
              message: {
                content: "Finding product according to your need"
              }
            }
          ]
        },
        products: recommendedProducts.map(p => ({
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.gallery?.[0] || "/image1.webp",
          slug: p.slug,
          description: p.description
        }))
      })
    }

    // For general questions, get AI response
    const completion = await openai.chat.completions.create({
      model: "mistralai/mistral-7b-instruct",
      temperature: 0.5,
      max_tokens: 150,
      messages: [
        {
          role: "system",
          content: "You are a helpful AI assistant for Chand Tailor. Respond briefly and helpfully. Keep response to 1-2 sentences max."
        },
        {
          role: "user",
          content: prompt
        }
      ]
    })

    let answer = completion?.choices?.[0]?.message?.content || "How can I help you?"

    // Clean up markdown
    answer = answer
      .replace(/\*+/g, "")
      .replace(/•/g, "")
      .replace(/-{2,}/g, "-")
      .trim()
      .substring(0, 200) // Limit length

    return Response.json({ 
      success: true,
      data: {
        choices: [
          {
            message: {
              content: answer
            }
          }
        ]
      },
      products: []
    })

  } catch (error) {
    console.error("AI Route Error:", error)

    return Response.json(
      { 
        success: true,
        data: {
          choices: [
            {
              message: {
                content: "How can I help you today?"
              }
            }
          ]
        },
        products: []
      },
      { status: 200 }
    )
  }
}


