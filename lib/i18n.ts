import { cookies } from "next/headers";
const fr: Record<string,string> = {
 "Marketplace":"Marché","Sell on AE11":"Vendre sur AE11","Favourites":"Favoris","Request a quote":"Demander un devis","About":"À propos","Contact":"Contact","Sign in":"Connexion","Create account":"Créer un compte","My account":"Mon compte",
 "Search equipment":"Rechercher du matériel","Find the right equipment. Connect with the right seller.":"Trouvez le bon équipement. Contactez le bon vendeur.",
 "Computers, office equipment, audio-visual technology and more.":"Ordinateurs, matériel de bureau, audiovisuel et plus encore.","Explore marketplace":"Explorer le marché",
 "Categories":"Catégories","Recently added":"Ajoutés récemment","Brands":"Marques","See all":"Tout voir",
 "Wide range":"Grand choix","Office, IT and audio-visual equipment":"Matériel de bureau, informatique et audiovisuel","Direct contact":"Contact direct","Message the seller or use WhatsApp":"Écrivez au vendeur ou via WhatsApp",
 "Quotes for organisations":"Devis pour organisations","Equip an office in bulk":"Équipez un bureau en gros","Need help?":"Besoin d'aide ?","Call or message us":"Appelez-nous ou écrivez-nous",
 "Shop":"Boutique","Company":"Entreprise","Help":"Aide","Sign out":"Déconnexion","Email":"E-mail","Password":"Mot de passe","Change password":"Changer le mot de passe",
 "Current password":"Mot de passe actuel","New password (10+ characters)":"Nouveau mot de passe (10+ caractères)","Repeat new password":"Répétez le mot de passe","Save password":"Enregistrer",
 "No account yet?":"Pas encore de compte ?","Already registered?":"Déjà inscrit ?","Admin dashboard":"Tableau de bord admin"};
export async function getLang() { return (await cookies()).get("lang")?.value === "fr" ? "fr" : "en"; }
export async function tr() { const l = await getLang(); return (s: string) => (l === "fr" ? fr[s] ?? s : s); }
