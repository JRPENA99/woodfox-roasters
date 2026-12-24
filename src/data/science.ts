/**
 * Published research behind the Why Woodfox page. Each was checked against its
 * abstract or full text in December 2026. If you add a scientific statement to
 * the site, add its source here first.
 */
export const sources = {
  species: { authors: 'Moeenfard, Rocha & Alves', year: 2014, title: 'Quantification of caffeoylquinic acids in coffee brews by HPLC-DAD', journal: 'Journal of Analytical Methods in Chemistry', doi: '10.1155/2014/965353', note: 'The green coffee ranges are quoted there from Farah & Donangelo, 2006.' },
  altitude: { authors: 'Worku et al.', year: 2018, title: 'Effect of altitude on biochemical composition and quality of green arabica coffee beans can be affected by shade and postharvest processing method', journal: 'Food Research International', doi: '10.1016/j.foodres.2017.11.016', note: '' },
  shade: { authors: 'Torrez et al.', year: 2023, title: 'Ecological quality as a coffee quality enhancer. A review', journal: 'Agronomy for Sustainable Development', doi: '10.1007/s13593-023-00874-z', note: '' },
  roast: { authors: 'Opitz et al.', year: 2017, title: 'Understanding the effects of roasting on antioxidant components of coffee brews', journal: 'Phytochemical Analysis', doi: '10.1002/pca.2661', note: '' },
  crack: { authors: 'Herawati et al.', year: 2019, title: 'Critical roasting level determines bioactive content and antioxidant activity of Robusta coffee beans', journal: 'Food Science and Biotechnology', doi: '10.1007/s10068-018-0442-x', note: '' },
  half: { authors: 'Pilipczuk et al.', year: 2015, title: 'The influence of roasting and additional processing on the content of bioactive components in special purpose coffees', journal: 'Journal of Food Science and Technology', doi: '10.1007/s13197-014-1646-6', note: '' },
};
export type SourceKey = keyof typeof sources;
export const sourceNumber = (k: SourceKey) => Object.keys(sources).indexOf(k) + 1;
