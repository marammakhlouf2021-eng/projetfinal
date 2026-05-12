import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SideAdminisComponent } from '../side-adminis/side-adminis.component';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-lesclasses',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterModule, SideAdminisComponent, CommonModule, FormsModule],
  templateUrl: './lesclasses.component.html',
  styleUrl: './lesclasses.component.css'
})
export class LesclassesComponent implements OnInit {

  classes: any[] = [];
  professeurs: any[] = [];
  toutesLesMatieres: any[] = [];
  matieresByClasse: any = {};
  modifEnCours: any = {};
  modifData: any = {};

  showFormClasse = false;
  showFormMatiereClasse: any = {};

  modifMatiereEnCours: any = {};
 modifMatiereData: any = {};

  activeTab: 'classes' | 'matieres' = 'classes';
confirmSupprimer: { type: string, id: string, nom: string } | null = null;
  // Formulaire nouvelle classe
  nouvelleClasse = { nom: '', niveau: '', specialite: '', groupe: '' };
  erreurClasse = '';

  // Formulaire nouvelle matière (indépendante)
  showFormMatiere = false;
  nouvelleMatiere = {
    nom: '',
    profsAutorises: [] as string[],
    pourcentages: { DS1: 25, DS2: 25, Examen: 40, TP: 10 }
  };

  // Formulaire ajouter matière à une classe
  matiereSelectionneeId: string = '';
  coefficientSelectionne: number = 1;

  niveaux = ['1ere', '2eme', '3eme', '4eme'];
  specialites = ['informatique', 'lettres', 'science', 'technique', 'math'];

  constructor(private api: ApiService) {}

  ngOnInit() {
    this.chargerClasses();
    this.chargerProfesseurs();
    this.chargerToutesLesMatieres();
  }

  chargerClasses() {
    this.api.getClasses().subscribe((data: any) => {
      this.classes = data;
      data.forEach((cls: any) => this.chargerMatieres(cls._id));
    });
  }

  chargerMatieres(classeId: string) {
    this.api.getMatieresByClasse(classeId).subscribe((data: any) => {
      this.matieresByClasse[classeId] = data;
    });
  }

  chargerProfesseurs() {
    this.api.getProfesseurs().subscribe((data: any) => {
      this.professeurs = data;
    });
  }

  chargerToutesLesMatieres() {
    this.api.getMatieres().subscribe((data: any) => {
      this.toutesLesMatieres = data;
    });
  }

  // Matières non encore assignées à cette classe
  getMatieresDisponibles(classeId: string): any[] {
    const assignees = (this.matieresByClasse[classeId] || []).map((m: any) => m._id);
    return this.toutesLesMatieres.filter(m => !assignees.includes(m._id));
  }

  getCoefficientDansClasse(mat: any, classeId: string): number {
    const entry = mat.classes?.find((c: any) => (c.classe?._id || c.classe) === classeId);
    return entry?.coefficient || 1;
  }

  // Ajouter classe avec vérification doublon
ajouterClasse() {

  this.erreurClasse = '';

  // Vérification champs obligatoires
  if (!this.nouvelleClasse.niveau || !this.nouvelleClasse.groupe) {
    this.erreurClasse = "Niveau et groupe obligatoires";
    return;
  }

  // Groupe = 1 lettre majuscule
  this.nouvelleClasse.groupe =
    this.nouvelleClasse.groupe.charAt(0).toUpperCase();

  // Spécialité obligatoire pour 2/3/4
  if (this.nouvelleClasse.niveau !== '1ere' && !this.nouvelleClasse.specialite) {
    this.erreurClasse = "Spécialité obligatoire pour ce niveau";
    return;
  }

  // Générer le nom automatiquement
  const niveauNum = this.nouvelleClasse.niveau
    .replace('ere', '')
    .replace('eme', '');

  const spec = this.nouvelleClasse.specialite
    ? this.nouvelleClasse.specialite.substring(0, 4)
    : '';

  const nomGenere = `${niveauNum} ${spec} ${this.nouvelleClasse.groupe}`.trim();

  // Construire objet à envoyer (IMPORTANT)
  const data: any = {
    niveau: this.nouvelleClasse.niveau,
    groupe: this.nouvelleClasse.groupe,
    nom: nomGenere
  };

  // Ajouter spécialité seulement si nécessaire
  if (this.nouvelleClasse.niveau !== '1ere') {
    data.specialite = this.nouvelleClasse.specialite;
  }

  // Envoi vers backend
  this.api.addClasse(data).subscribe({
    next: () => {
      this.nouvelleClasse = {
        nom: '',
        niveau: '',
        specialite: '',
        groupe: ''
      };
      this.showFormClasse = false;
      this.chargerClasses();
    },
    error: (err) => {
      this.erreurClasse = err.error?.message || "Erreur lors de l'ajout";
    }
  });
}
  supprimerClasse(id: string, nom: string) {
  this.confirmSupprimer = { type: 'classe', id, nom };
}

  // Ajouter matière indépendante
// Ajouter ces variables
classeModifier: any = null;
erreurModifClasse = '';

// Ajouter cette méthode
ouvrirModifClasse(cls: any) {
  this.classeModifier = { ...cls };
}

enregistrerModifClasse() {
  this.erreurModifClasse = '';

  if (!this.classeModifier.niveau || !this.classeModifier.groupe) {
    this.erreurModifClasse = "Niveau et groupe obligatoires";
    return;
  }

  if (this.classeModifier.niveau !== '1ere' && !this.classeModifier.specialite) {
    this.erreurModifClasse = "Spécialité obligatoire pour ce niveau";
    return;
  }

  this.classeModifier.groupe = this.classeModifier.groupe.charAt(0).toUpperCase();

  this.api.updateClasse(this.classeModifier._id, {
    niveau: this.classeModifier.niveau,
    specialite: this.classeModifier.niveau === '1ere' ? '' : this.classeModifier.specialite,
    groupe: this.classeModifier.groupe
  }).subscribe({
    next: () => {
      this.classeModifier = null;
      this.erreurModifClasse = '';
      this.chargerClasses();
    },
    error: (err: any) => {
      this.erreurModifClasse = err.error?.message || "Erreur lors de la modification";
    }
  });
}

annulerModifClasse() {
  this.classeModifier = null;
  this.erreurModifClasse = '';
}

erreurMatiere = ''; // ✅ Ajouter cette variable en haut

ajouterMatiere() {
  this.erreurMatiere = ''; // ✅ Reset erreur

  if (!this.nouvelleMatiere.nom) {
    this.erreurMatiere = "Nom obligatoire";
    return;
  }

  const data = {
    nom: this.nouvelleMatiere.nom.toLowerCase(),
    profsAutorises: this.nouvelleMatiere.profsAutorises,
    pourcentages: this.nouvelleMatiere.pourcentages
  };

  this.api.addMatiere(data).subscribe({
    next: () => {
      this.nouvelleMatiere = {
        nom: '',
        profsAutorises: [],
        pourcentages: { DS1: 25, DS2: 25, Examen: 40, TP: 10 }
      };
      this.showFormMatiere = false;
      this.erreurMatiere = '';
      this.chargerToutesLesMatieres();
    },
    error: (err: any) => {
      // ✅ Afficher le message d'erreur du backend
      this.erreurMatiere = err.error?.message || "Erreur lors de l'ajout";
    }
  });
}

  toggleProfAutorise(id: string) {
    const index = this.nouvelleMatiere.profsAutorises.indexOf(id);
    if (index === -1) this.nouvelleMatiere.profsAutorises.push(id);
    else this.nouvelleMatiere.profsAutorises.splice(index, 1);
  }

  // Ajouter matière existante à une classe
  ajouterMatiereAClasse(classeId: string) {
    if (!this.matiereSelectionneeId) {
      alert("Choisissez une matière");
      return;
    }
    this.api.addClasseToMatiere(this.matiereSelectionneeId, classeId, this.coefficientSelectionne).subscribe({
      next: () => {
        this.matiereSelectionneeId = '';
        this.coefficientSelectionne = 1;
        this.showFormMatiereClasse[classeId] = false;
        this.chargerMatieres(classeId);
        this.chargerToutesLesMatieres();
      },
      error: (err: any) => alert(err.error?.message || "Erreur")
    });
  }

 retirerMatiereDeClasse(matiereId: string, classeId: string, nom: string) {
  this.confirmSupprimer = { type: 'retirer', id: `${matiereId}_${classeId}`, nom };
}

  supprimerMatiere(id: string, nom: string) {
  this.confirmSupprimer = { type: 'matiere', id, nom };
}
  formaterGroupe() {
  if (this.nouvelleClasse.groupe) {
    this.nouvelleClasse.groupe =
      this.nouvelleClasse.groupe.charAt(0).toUpperCase();
  }
}
getProfAssigne(mat: any, classeId: string): string {
  const entry = mat.classes?.find((c: any) => 
    (c.classe?._id || c.classe)?.toString() === classeId.toString()
  );
  if (!entry || !entry.profId) return 'Non assigné';
  
  const profId = entry.profId?._id || entry.profId;
  const prof = mat.profsAutorises?.find((p: any) => 
    (p._id || p)?.toString() === profId?.toString()
  );
  return prof ? `${prof.nom} ${prof.prenom}` : 'Non assigné';
}

ouvrirModif(mat: any, classeId: string) {
  const key = `${mat._id}_${classeId}`;
  this.modifEnCours[key] = true;
  const entry = mat.classes?.find((c: any) => (c.classe?._id || c.classe) === classeId);
  this.modifData[key] = {
    coefficient: entry?.coefficient || 1,
    profId: entry?.profId?._id || entry?.profId || ''
  };
}

enregistrerModif(matiereId: string, classeId: string) {
  const key = `${matiereId}_${classeId}`;
  const data = this.modifData[key];
  this.api.updateMatiereClasse(matiereId, classeId, data.coefficient, data.profId).subscribe({
    next: () => {
      this.modifEnCours[key] = false;
      this.chargerMatieres(classeId);
      this.chargerToutesLesMatieres();
    },
    error: (err: any) => alert(err.error?.message || 'Erreur')
  });
}
ouvrirModifMatiere(mat: any) {
  this.modifMatiereEnCours[mat._id] = true;
  this.modifMatiereData[mat._id] = {
    nom: mat.nom,
    profsAutorises: mat.profsAutorises.map((p: any) => p._id || p),
    // ✅ Ajouter pourcentages
    pourcentages: mat.pourcentages || { DS1: 25, DS2: 25, Examen: 40, TP: 10 }
  };
}

toggleProfModif(matiereId: string, profId: string) {
  const liste = this.modifMatiereData[matiereId].profsAutorises;
  const index = liste.indexOf(profId);
  if (index === -1) liste.push(profId);
  else liste.splice(index, 1);
}

enregistrerModifMatiere(matiereId: string) {
  const data = this.modifMatiereData[matiereId];

  this.api.updateMatiere(matiereId, {
    nom: data.nom.toLowerCase().trim(),
    profsAutorises: data.profsAutorises,
    pourcentages: data.pourcentages
  }).subscribe({
    next: () => {
      // ✅ Aussi mettre à jour matieresAutorisees dans chaque professeur
      const tousLesProfIds = this.professeurs.map((p: any) => p._id);

      const promises = tousLesProfIds.map((profId: string) => {
        const prof = this.professeurs.find((p: any) => p._id === profId);
        const matieresActuelles = prof?.matieresAutorisees?.map((m: any) => m._id || m) || [];

        let nouvellesMatieres: string[];

        if (data.profsAutorises.includes(profId)) {
          // ✅ Prof autorisé → ajouter la matière s'il ne l'a pas
          if (!matieresActuelles.includes(matiereId)) {
            nouvellesMatieres = [...matieresActuelles, matiereId];
          } else {
            return Promise.resolve(); // déjà là
          }
        } else {
          // ✅ Prof non autorisé → retirer la matière s'il l'a
          if (matieresActuelles.includes(matiereId)) {
            nouvellesMatieres = matieresActuelles.filter((m: string) => m !== matiereId);
          } else {
            return Promise.resolve(); // déjà absent
          }
        }

        return this.api.updateMatieresAutorisees(profId, nouvellesMatieres).toPromise();
      });

      Promise.all(promises).then(() => {
        this.modifMatiereEnCours[matiereId] = false;
        this.modifMatiereData[matiereId] = null;
        this.chargerToutesLesMatieres();
        this.chargerProfesseurs(); // ✅ Recharger les profs aussi
        this.classes.forEach(cls => this.chargerMatieres(cls._id));
      });
    },
    error: (err: any) => {
      console.log('Erreur update matiere:', err);
      alert(err.error?.message || 'Erreur lors de la mise à jour');
    }
  });
}
confirmerSuppression() {
  if (!this.confirmSupprimer) return;
  const { type, id } = this.confirmSupprimer;

  if (type === 'classe') {
    this.api.deleteClasse(id).subscribe({
      next: () => {
        this.confirmSupprimer = null;
        this.chargerClasses();
      },
      error: (err: any) => console.log(err)
    });

  } else if (type === 'matiere') {
    this.api.deleteMatiere(id).subscribe({
      next: () => {
        this.confirmSupprimer = null;
        this.chargerToutesLesMatieres();
        this.classes.forEach(cls => this.chargerMatieres(cls._id));
      },
      error: (err: any) => console.log(err)
    });

  } else if (type === 'retirer') {
    const [matiereId, classeId] = id.split('_');
    this.api.removeClasseFromMatiere(matiereId, classeId).subscribe({
      next: () => {
        this.confirmSupprimer = null;
        this.chargerMatieres(classeId);
        this.chargerToutesLesMatieres();
      },
      error: (err: any) => console.log(err)
    });
  }
}

// ✅ Annuler la suppression
annulerSuppression() {
  this.confirmSupprimer = null;
}
}