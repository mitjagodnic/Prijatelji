import { GoogleGenAI } from "@google/genai";

export const generateLinkedInDraft = async (
  topic: string,
  tone: string,
  keyPoints: string,
  type: 'text' | 'image_prompt' = 'text'
): Promise<string> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key provided. Returning mock response.");
    return new Promise((resolve) => {
      setTimeout(() => {
        if (type === 'image_prompt') {
          resolve("## Predlog za sliko:\n\n**Opis:** Fotografija iz ptičje perspektive, ki prikazuje ekipo med brainstormingom. Na mizi so razmetani papirji in kava, svetloba je naravna in topla.\n**Stil:** Cinematic, 4k, realistic.");
        } else {
          resolve(
            `## Storydoing Predlog:\n\nNamesto "Prizadevamo si za odličnost", recite:\n\n**"Včeraj smo ostali v pisarni do 22. ure, dokler nismo rešili zadnje napake. Ker nam ni vseeno."**\n\n(To je samo demo. Za pravi AI potrebujete API ključ.)`
          );
        }
      }, 1500);
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let prompt = "";
    
    if (type === 'image_prompt') {
      prompt = `
        Deluješ kot umetniški direktor. Na podlagi teme "${topic}" in ključnih točk "${keyPoints}" ustvari detajlen opis (prompt) za generiranje slike (npr. za Midjourney ali DALL-E).
        Stil naj bo: ${tone}.
        Izhod naj bo v slovenščini, strukturiran kot: Opis scene, Osvetlitev, Kompozicija.
      `;
    } else {
      prompt = `
        Deluješ kot urednik za "Storydoing" vsebine. Tvoj cilj je odstraniti korporativni žargon in ga nadomestiti s konkretnimi dejanji, glagoli in človeškimi zgodbami.
        
        Naloga: ${topic}
        Želeni ton: ${tone}
        Vhodni podatki / Navodila: ${keyPoints}
        
        Izhod naj bo v slovenskem jeziku.
        Bodi kratek, konkreten in uporabi aktivne glagole. Izogibaj se pridevnikom kot so "vrhunski", "vodilni", "inovativni", razen če so podprti z dejstvi.
      `;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "Napaka pri generiranju besedila.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Oprostite, trenutno ne morem ustvariti osnutka. Poskusite znova kasneje.";
  }
};

export const estimateAgencyTask = async (brief: string): Promise<{ cost: string; time: string; reasoning: string }> => {
  // PRICE LIST CONTEXT
  const pricelist = `
    CENIK STORITEV DOBRE ZGODBE:
    1. Svetovanje / Branding arhitektura / Own media strategije: 165 € / uro
    2. Strategija / Koncepti serij / Kreativne kampanje / Analize: 125 € / uro
    3. Uredniški načrti / Priprava vizualne identifikacije: 105 € / uro
    4. Produkcija (Tekstopisje, Grafika, Animacija, Snemanje, Montaža): 95 € / uro
    5. Odkup posnetka (Clip): 45 € / kos
    
    OBVEZNO: Na končni seštevek ur dodaj +15% pribitek za vodenje projekta (Account management).
  `;

  if (!process.env.API_KEY) {
     return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          cost: "430 € - 550 €",
          time: "3 - 5 dni",
          reasoning: "Ocena temelji na ceniku: 4 ure produkcije (montaža/grafika) po 95 €/h + 15% vodenje projekta. Zahtevnost je srednja."
        });
      }, 2000);
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const prompt = `
      Deluješ kot vodja projektov (Account Manager) v agenciji "Dobre zgodbe".
      Tvoja naloga je pripraviti informativno ponudbo na podlagi cenika in briefa stranke.
      
      CENIK:
      ${pricelist}

      BRIEF STRANKE:
      "${brief}"
      
      NAVODILA:
      1. Kategoriziraj delo glede na cenik (npr. ali gre za strategijo ali produkcijo?).
      2. Oceni realno število ur za izvedbo.
      3. Izračunaj ceno: (Ure * Urna postavka) + 15% vodenje projekta.
      4. Vrni rezultat v JSON formatu.

      Vrni SAMO JSON v formatu:
      {
        "cost": "string (npr. 450 € - 500 €)",
        "time": "string (npr. 3 delovne dni)",
        "reasoning": "string (Kratek opis izračuna: npr. 'Ocenjujemo 3 ure montaže (95€/h) in 1 uro usklajevanja (+15% vodenje).')"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const json = JSON.parse(response.text || "{}");
    return json;
  } catch (error) {
    console.error("Estimate Error", error);
    return {
      cost: "Na povpraševanje",
      time: "Po dogovoru",
      reasoning: "Zaradi napake v sistemu prosimo, da pošljete zahtevek za ročno oceno."
    };
  }
};